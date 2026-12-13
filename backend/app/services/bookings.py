"""Booking and cancellation rules."""
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.constants import BOOKING_CANCELLED, BOOKING_CONFIRMED
from app.errors import ConflictError, ForbiddenError, NotFoundError
from app.models import Booking, Event, User
from app.timeutils import ensure_utc, utcnow


def book_tickets(db: Session, user: User, event_id: int, tickets: int) -> Booking:
    """Reserve ``tickets`` seats for ``user``.

    The event row is locked (SELECT ... FOR UPDATE) so two people can never
    buy the same last seats at the same time.
    """
    event = db.scalar(select(Event).where(Event.id == event_id).with_for_update())
    if event is None:
        raise NotFoundError("Event not found.")
    if ensure_utc(event.starts_at) <= utcnow():
        raise ConflictError("This event has already started, so it can no longer be booked.")
    if event.seats_available == 0:
        raise ConflictError("This event is sold out.")
    if tickets > event.seats_available:
        raise ConflictError(
            f"Only {event.seats_available} seat{'s' if event.seats_available != 1 else ''} left. "
            f"You asked for {tickets}."
        )

    event.seats_available -= tickets
    booking = Booking(
        user_id=user.id,
        event_id=event.id,
        tickets=tickets,
        total_price=(event.ticket_price * tickets).quantize(Decimal("0.01")),
        status=BOOKING_CONFIRMED,
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def list_user_bookings(db: Session, user: User) -> list[Booking]:
    stmt = select(Booking).where(Booking.user_id == user.id).order_by(Booking.booked_at.desc(), Booking.id.desc())
    return list(db.scalars(stmt).unique())


def cancel_booking(db: Session, user: User, booking_id: int) -> Booking:
    booking = db.scalar(select(Booking).where(Booking.id == booking_id).with_for_update(of=Booking))
    if booking is None:
        raise NotFoundError("Booking not found.")
    if booking.user_id != user.id:
        raise ForbiddenError("You can only cancel your own bookings.")
    if booking.status == BOOKING_CANCELLED:
        raise ConflictError("This booking has already been cancelled.")

    event = db.scalar(select(Event).where(Event.id == booking.event_id).with_for_update())
    if ensure_utc(event.starts_at) <= utcnow():
        raise ConflictError("This event has already started, so the booking can no longer be cancelled.")

    booking.status = BOOKING_CANCELLED
    booking.cancelled_at = utcnow()
    event.seats_available += booking.tickets
    db.commit()
    db.refresh(booking)
    return booking
