"""Domain constants shared by models, schemas and services."""

# Concert genres. These are the values accepted for an event's `category`.
CONCERT_CATEGORIES: tuple[str, ...] = (
    "rock",
    "pop",
    "hip-hop",
    "electronic",
    "jazz",
    "classical",
    "indie",
    "folk",
    "metal",
    "bollywood",
)

ROLE_USER = "user"
ROLE_ADMIN = "admin"

BOOKING_CONFIRMED = "confirmed"
BOOKING_CANCELLED = "cancelled"
