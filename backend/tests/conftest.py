import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app import models
from app.database import Base, get_db
from app.main import app
from app.security import hash_password


@pytest.fixture
def session_factory(tmp_path):
    """Create a fresh temporary SQLite database and return a session factory."""
    engine = create_engine(
        f"sqlite:///{tmp_path / 'test.db'}",
        connect_args={"check_same_thread": False},
    )
    Base.metadata.create_all(bind=engine)
    yield sessionmaker(bind=engine, autoflush=False, autocommit=False)
    engine.dispose()


@pytest.fixture
def client(session_factory):
    """A test client whose app uses the temporary database."""

    def override_get_db():
        db = session_factory()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


def _login_headers(client, email, password):
    token = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def admin_headers(client, session_factory):
    """Auth headers for an admin (admins can't be created via the API)."""
    db = session_factory()
    db.add(
        models.User(
            name="Admin",
            email="admin@example.com",
            hashed_password=hash_password("admin12345"),
            role="admin",
        )
    )
    db.commit()
    db.close()
    return _login_headers(client, "admin@example.com", "admin12345")


@pytest.fixture
def user_headers(client):
    """Auth headers for a normal registered user."""
    client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": "user@example.com", "password": "secret123"},
    )
    return _login_headers(client, "user@example.com", "secret123")

@pytest.fixture
def create_event(client, admin_headers):
    """Factory fixture: create an event through the API as an admin."""

    def _create(code, **overrides):
        payload = {
            "code": code,
            "name": "Rock Night",
            "venue": "City Arena",
            "category": "concert",
            "starts_at": "2030-03-10T18:00:00Z",
            "ticket_price": 500.0,
            "seats_available": 100,
        }
        payload.update(overrides)
        response = client.post("/api/events", json=payload, headers=admin_headers)
        assert response.status_code == 201
        return response.json()

    return _create




