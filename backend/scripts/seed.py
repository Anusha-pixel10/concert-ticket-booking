"""Create the admin account, a demo customer and a set of sample concerts.

Run from the backend folder:  python -m scripts.seed
Safe to run more than once: existing records are left alone.
"""
from datetime import timedelta
from decimal import Decimal

from sqlalchemy import select

from app import models  # noqa: F401
from app.config import get_settings
from app.constants import ROLE_ADMIN, ROLE_USER
from app.database import Base, SessionLocal, engine
from app.models import Event, User
from app.security import hash_password
from app.timeutils import utcnow

# (code, name, venue, category, days from now, price, seats, description)
SAMPLE_CONCERTS = [
    ("IND-011", "Glasshouse Sundays", "Lantern Hall", "indie", 2, "650", 5,
     "A mellow afternoon of acoustic indie from three local songwriters."),
    ("JAZ-003", "Kavya Rao Quartet: Midnight Ragas", "Blue Door Club", "jazz", 3, "900", 80,
     "Carnatic ragas reimagined for a late-night jazz quartet."),
    ("NM-001", "Neon Monsoon: Static Bloom Tour", "Lantern Hall", "indie", 6, "1200", 240,
     "Dream-pop with big synths and bigger choruses."),
    ("BOL-010", "Bollywood Nights Unplugged", "Grand Pavilion", "bollywood", 8, "1100", 0,
     "Chart-topping film songs, stripped back and sung live."),
    ("HH-006", "Rhyme District Live", "Arena 9", "hip-hop", 9, "1000", 900,
     "Six MCs, one DJ and a crowd that knows every word."),
    ("ROC-002", "The Velvet Tamarinds", "Marina Open Air Arena", "rock", 11, "1800", 600,
     "Loud guitars under the open sky, with fireworks for the encore."),
    ("SKY-004", "Skyline Static", "Harbour Warehouse", "electronic", 14, "2500", 1200,
     "Eight hours of house and techno in a converted harbour warehouse."),
    ("FOLK-007", "Paper Boats", "The Courtyard", "folk", 17, "750", 150,
     "Storytelling folk songs performed in a lantern-lit courtyard."),
    ("CLS-005", "Chamber Orchestra: Winter Gala", "Rosewood Concert Hall", "classical", 20, "1500", 350,
     "Vivaldi's Winter and a new commission for strings."),
    ("MTL-008", "Iron Tide", "Basement 13", "metal", 25, "1400", 400,
     "Heavy riffs, pit etiquette strictly enforced."),
    ("POP-009", "Mira Solace: Afterglow", "Skyline Dome", "pop", 30, "3200", 2000,
     "The Afterglow tour, with a full band and a stage that moves."),
    ("EDM-012", "Pulse Theory", "Harbour Warehouse", "electronic", 40, "2200", 1500,
     "A live audiovisual set built around lasers and modular synths."),
]


def main() -> None:
    settings = get_settings()
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        def ensure_user(name: str, email: str, password: str, role: str) -> None:
            if db.scalar(select(User).where(User.email == email)) is None:
                db.add(User(name=name, email=email, password_hash=hash_password(password), role=role))
                print(f"  created {role}: {email}")

        ensure_user(settings.admin_name, settings.admin_email.lower(), settings.admin_password, ROLE_ADMIN)
        ensure_user("Demo Fan", "fan@stagedoor.app", "fan12345", ROLE_USER)

        for code, name, venue, category, days, price, seats, description in SAMPLE_CONCERTS:
            if db.scalar(select(Event).where(Event.code == code)):
                continue
            starts_at = (utcnow() + timedelta(days=days)).replace(hour=13, minute=30, second=0, microsecond=0)
            db.add(Event(code=code, name=name, venue=venue, category=category, starts_at=starts_at,
                         ticket_price=Decimal(price), seats_available=seats, description=description))
            print(f"  created event: {code} {name}")
        db.commit()
    print("Seed complete.")


if __name__ == "__main__":
    main()
