"""Event (concert) management: search, create, update, delete and add seats."""
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal

from sqlalchemy import delete, func, or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import BOOKING_CONFIRMED
from app.errors import ConflictError, NotFoundError, UnprocessableError
from app.models import Booking, Event
from app.schemas import EventCreate, EventUpdate
from app.timeutils import ensure_utc, utcnow


@dataclass
class EventFilters:
    q: str | None = None  # matches name or venue
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None  # inclusive
    min_price: Decimal | None = None
    max_price: Decimal | None = None


def _contains(value: str) -> str:
    """Build a case-insensitive LIKE pattern, escaping user-supplied wildcards."""
    escaped = value.strip().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
    return f"%{escaped}%"


def _duplicate_code_error(code: str) -> ConflictError:
    return ConflictError(f"An event with code '{code}' already exists. Event codes must be unique.")


def get_event(db: Session, event_id: int) -> Event:
    event = db.get(Event, event_id)
    if event is None:
        raise NotFoundError("Event not found.")
    return event


def search_events(db: Session, filters: EventFilters, include_past: bool = False) -> list[Event]:
    if filters.min_price is not None and filters.max_price is not None and filters.min_price > filters.max_price:
        raise UnprocessableError("Minimum price cannot be greater than maximum price.")
    if filters.date_from and filters.date_to and ensure_utc(filters.date_from) > ensure_utc(filters.date_to):
        raise UnprocessableError("Start date cannot be after end date.")

    stmt = select(Event)
    if not include_past:
        stmt = stmt.where(Event.starts_at > utcnow())
    if filters.q and filters.q.strip():
        pattern = _contains(filters.q)
        stmt = stmt.where(or_(Event.name.ilike(pattern, escape="\\"), Event.venue.ilike(pattern, escape="\\")))
    if filters.name and filters.name.strip():
        stmt = stmt.where(Event.name.ilike(_contains(filters.name), escape="\\"))
    if filters.venue and filters.venue.strip():
        stmt = stmt.where(Event.venue.ilike(_contains(filters.venue), escape="\\"))
    if filters.category and filters.category.strip():
        stmt = stmt.where(Event.category == filters.category.strip().lower())
    if filters.date_from:
        stmt = stmt.where(Event.starts_at >= ensure_utc(filters.date_from))
    if filters.date_to:
        stmt = stmt.where(Event.starts_at <= ensure_utc(filters.date_to))
    if filters.min_price is not None:
        stmt = stmt.where(Event.ticket_price >= filters.min_price)
    if filters.max_price is not None:
        stmt = stmt.where(Event.ticket_price <= filters.max_price)

    return list(db.scalars(stmt.order_by(Event.starts_at.asc(), Event.id.asc())))


def _code_in_use(db: Session, code: str, exclude_id: int | None = None) -> bool:
    stmt = select(Event.id).where(Event.code == code)
    if exclude_id is not None:
        stmt = stmt.where(Event.id != exclude_id)
    return db.scalar(stmt) is not None


def create_event(db: Session, data: EventCreate) -> Event:
    if _code_in_use(db, data.code):
        raise _duplicate_code_error(data.code)
    if data.starts_at <= utcnow():
        raise UnprocessableError("An event must start in the future.")

    event = Event(**data.model_dump())
    db.add(event)
    try:
        db.commit()
    except IntegrityError:  # lost a race against another admin using the same code
        db.rollback()
        raise _duplicate_code_error(data.code)
    return event


def update_event(db: Session, event_id: int, data: EventUpdate) -> Event:
    event = get_event(db, event_id)
    changes = data.model_dump(exclude_unset=True, exclude_none=True)

    new_code = changes.get("code")
    if new_code and new_code != event.code and _code_in_use(db, new_code, exclude_id=event.id):
        raise _duplicate_code_error(new_code)
    new_start = changes.get("starts_at")
    if new_start and new_start != ensure_utc(event.starts_at) and new_start <= utcnow():
        raise UnprocessableError("An event must start in the future.")

    for field, value in changes.items():
        setattr(event, field, value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise _duplicate_code_error(new_code or event.code)
    return event


def delete_event(db: Session, event_id: int) -> None:
    event = get_event(db, event_id)
    confirmed = db.scalar(
        select(func.count()).select_from(Booking).where(
            Booking.event_id == event.id, Booking.status == BOOKING_CONFIRMED
        )
    )
    if confirmed:
        raise ConflictError(
            f"This event has {confirmed} confirmed booking(s) and cannot be deleted. "
            "Ask customers to cancel first, or keep the event."
        )
    db.execute(delete(Booking).where(Booking.event_id == event.id))  # only cancelled ones remain
    db.delete(event)
    db.commit()


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    # Lock the row so concurrent bookings/seat additions cannot lose updates.
    event = db.scalar(select(Event).where(Event.id == event_id).with_for_update())
    if event is None:
        raise NotFoundError("Event not found.")
    event.seats_available += seats
    db.commit()
    return event
