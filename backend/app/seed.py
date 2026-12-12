"""Seed the database with an admin account and sample events.

Run from the backend folder:   python -m app.seed
Safe to run more than once: anything that already exists is skipped.
"""

import os
from datetime import timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app import models
from app.database import Base, SessionLocal, engine
from app.security import hash_password
from app.timeutils import utc_now

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@example.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin@12345")


def _sample_events() -> list[dict]:
    """Sample events dated relative to today, so they are always upcoming."""

    def in_days(days: int, hour: int = 18):
        moment = utc_now() + timedelta(days=days)
        return moment.replace(hour=hour, minute=0, second=0, microsecond=0)

    return [
        dict(code="CONC-001", name="Rock Night", venue="City Arena",
             category="concert", starts_at=in_days(10), ticket_price=499.0,
             seats_available=120),
        dict(code="CONF-001", name="Python Developers Summit", venue="Tech Park Hall",
             category="conference", starts_at=in_days(20, 9), ticket_price=1500.0,
             seats_available=60),
        dict(code="SPRT-001", name="City Football Final", venue="National Stadium",
             category="sports", starts_at=in_days(30), ticket_price=800.0,
             seats_available=500),
        dict(code="THTR-001", name="The Midnight Play", venue="Royal Theatre",
             category="theatre", starts_at=in_days(15, 19), ticket_price=350.0,
             seats_available=40),
        # Sold out on purpose, to show the disabled Book button in the UI.
        dict(code="CONC-002", name="Jazz Evening", venue="Blue Note Club",
             category="concert", starts_at=in_days(5, 20), ticket_price=650.0,
             seats_available=0),
    ]


def seed_database(db: Session) -> None:
    """Create the admin and sample events if they do not exist yet."""
    admin = db.scalar(select(models.User).where(models.User.email == ADMIN_EMAIL))
    if admin is None:
        db.add(
            models.User(
                name="Admin",
                email=ADMIN_EMAIL,
                hashed_password=hash_password(ADMIN_PASSWORD),
                role="admin",
            )
        )

    for data in _sample_events():
        exists = db.scalar(select(models.Event).where(models.Event.code == data["code"]))
        if exists is None:
            db.add(models.Event(**data))

    db.commit()


if __name__ == "__main__":  # pragma: no cover
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()
    try:
        seed_database(session)
        print(f"Seeded. Admin login: {ADMIN_EMAIL} / {ADMIN_PASSWORD}")
    finally:
        session.close()