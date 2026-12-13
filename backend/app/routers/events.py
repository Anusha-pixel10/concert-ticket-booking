from datetime import datetime
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.constants import CONCERT_CATEGORIES, ROLE_ADMIN
from app.database import get_db
from app.deps import get_current_user, require_admin
from app.models import User
from app.schemas import AddSeatsIn, EventCreate, EventOut, EventUpdate
from app.services import events as event_service
from app.services.events import EventFilters

router = APIRouter(prefix="/api/events", tags=["events"])


@router.get("/categories", response_model=list[str])
def list_categories():
    """The concert genres an event can use."""
    return list(CONCERT_CATEGORIES)


@router.get("", response_model=list[EventOut])
def list_events(
    include_past: bool = Query(False, description="Admins only: also return events that already started."),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """All upcoming events, soonest first."""
    return event_service.search_events(db, EventFilters(), include_past=include_past and user.role == ROLE_ADMIN)


@router.get("/search", response_model=list[EventOut])
def search_events(
    q: str | None = Query(None, description="Text matched against name or venue."),
    name: str | None = None,
    venue: str | None = None,
    category: str | None = None,
    date_from: datetime | None = Query(None, description="ISO datetime, inclusive."),
    date_to: datetime | None = Query(None, description="ISO datetime, inclusive."),
    min_price: Decimal | None = Query(None, ge=0),
    max_price: Decimal | None = Query(None, ge=0),
    include_past: bool = False,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Search upcoming events by name, venue, category, date range and price range."""
    filters = EventFilters(q, name, venue, category, date_from, date_to, min_price, max_price)
    return event_service.search_events(db, filters, include_past=include_past and user.role == ROLE_ADMIN)


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return event_service.get_event(db, event_id)


@router.post("", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(data: EventCreate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return event_service.create_event(db, data)


@router.put("/{event_id}", response_model=EventOut)
def update_event(event_id: int, data: EventUpdate, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return event_service.update_event(db, event_id, data)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(event_id: int, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    event_service.delete_event(db, event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/add-seats", response_model=EventOut)
def add_seats(event_id: int, data: AddSeatsIn, db: Session = Depends(get_db), _: User = Depends(require_admin)):
    return event_service.add_seats(db, event_id, data.seats)
