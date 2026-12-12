from sqlalchemy import func, select

from app import models
from app.seed import ADMIN_EMAIL, ADMIN_PASSWORD, seed_database


def count(db, model):
    return db.scalar(select(func.count()).select_from(model))


def test_seed_creates_an_admin_and_sample_events(session_factory):
    db = session_factory()

    seed_database(db)

    admin = db.scalar(select(models.User).where(models.User.email == ADMIN_EMAIL))
    assert admin is not None
    assert admin.role == "admin"
    assert count(db, models.Event) > 0
    db.close()


def test_seed_is_safe_to_run_twice(session_factory):
    db = session_factory()
    seed_database(db)
    users_after_first = count(db, models.User)
    events_after_first = count(db, models.Event)

    seed_database(db)

    assert count(db, models.User) == users_after_first
    assert count(db, models.Event) == events_after_first
    db.close()


def test_seeded_admin_can_log_in(client, session_factory):
    db = session_factory()
    seed_database(db)
    db.close()

    response = client.post(
        "/api/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD}
    )

    assert response.status_code == 200


def test_seeded_events_are_upcoming_and_one_is_sold_out(
    client, session_factory, user_headers
):
    db = session_factory()
    seed_database(db)
    db.close()

    events = client.get("/api/events", headers=user_headers).json()

    assert len(events) >= 4
    assert any(event["seats_available"] == 0 for event in events)