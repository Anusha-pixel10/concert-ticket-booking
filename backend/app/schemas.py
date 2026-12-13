"""Pydantic request/response schemas, including the business-rule input validation."""
import re
from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    BeforeValidator,
    ConfigDict,
    EmailStr,
    Field,
    PlainSerializer,
    StringConstraints,
    computed_field,
    field_validator,
)

from app.constants import BOOKING_CONFIRMED, CONCERT_CATEGORIES
from app.timeutils import ensure_utc, utcnow


# --------------------------------------------------------------------------- #
# Reusable field types
# --------------------------------------------------------------------------- #
def _whole_number(label: str, minimum: int):
    """Build a validator that only accepts real integers (no floats, strings or booleans)."""

    def check(value):
        if isinstance(value, bool) or not isinstance(value, int) or value < minimum:
            raise ValueError(f"{label} must be a whole number of at least {minimum}.")
        return value

    return BeforeValidator(check)


def _normalise_code(value: str) -> str:
    value = value.upper()
    if not re.fullmatch(r"[A-Z0-9][A-Z0-9_-]{2,19}", value):
        raise ValueError("Event code must be 3-20 characters: letters, numbers, hyphens or underscores.")
    return value


def _normalise_category(value: str) -> str:
    value = value.lower()
    if value not in CONCERT_CATEGORIES:
        raise ValueError(f"Category must be one of: {', '.join(CONCERT_CATEGORIES)}.")
    return value


def _aware_utc(value: datetime) -> datetime:
    return ensure_utc(value)


Money = Annotated[
    Decimal,
    Field(ge=0, max_digits=10, decimal_places=2),
    PlainSerializer(float, return_type=float, when_used="json"),
]
Trimmed = Annotated[str, StringConstraints(strip_whitespace=True)]
EventCode = Annotated[str, StringConstraints(strip_whitespace=True), AfterValidator(_normalise_code)]
EventName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
Category = Annotated[str, StringConstraints(strip_whitespace=True), AfterValidator(_normalise_category)]
AwareDatetime = Annotated[datetime, AfterValidator(_aware_utc)]
TicketCount = Annotated[int, _whole_number("Tickets", 1)]
SeatCount = Annotated[int, _whole_number("Seats", 1)]
InitialSeats = Annotated[int, _whole_number("Seats available", 0)]


# --------------------------------------------------------------------------- #
# Auth
# --------------------------------------------------------------------------- #
class RegisterIn(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def password_rules(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password must be at least 8 characters.")
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must be at most 72 bytes long.")
        return value


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    role: str


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --------------------------------------------------------------------------- #
# Events
# --------------------------------------------------------------------------- #
class EventCreate(BaseModel):
    code: EventCode
    name: EventName
    venue: EventName
    category: Category
    starts_at: AwareDatetime
    ticket_price: Money
    seats_available: InitialSeats
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] = ""


class EventUpdate(BaseModel):
    """Partial update. Seats are changed through the dedicated add-seats endpoint."""

    code: EventCode | None = None
    name: EventName | None = None
    venue: EventName | None = None
    category: Category | None = None
    starts_at: AwareDatetime | None = None
    ticket_price: Money | None = None
    description: Annotated[str, StringConstraints(strip_whitespace=True, max_length=2000)] | None = None


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: Money
    seats_available: int
    description: str
    created_at: datetime

    @computed_field  # type: ignore[prop-decorator]
    @property
    def has_started(self) -> bool:
        return ensure_utc(self.starts_at) <= utcnow()

    @computed_field  # type: ignore[prop-decorator]
    @property
    def is_sold_out(self) -> bool:
        return self.seats_available <= 0


class AddSeatsIn(BaseModel):
    seats: SeatCount


# --------------------------------------------------------------------------- #
# Bookings
# --------------------------------------------------------------------------- #
class BookingIn(BaseModel):
    tickets: TicketCount


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tickets: int
    total_price: Money
    booked_at: datetime
    status: str
    cancelled_at: datetime | None
    event: EventOut

    @computed_field  # type: ignore[prop-decorator]
    @property
    def can_cancel(self) -> bool:
        return self.status == BOOKING_CONFIRMED and not self.event.has_started
