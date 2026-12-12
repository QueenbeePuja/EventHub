import pytest
from fastapi import HTTPException

from app.dependencies import require_admin
from app.models import User


def make_user(role: str) -> User:
    """Build a User object in memory (no database needed)."""
    return User(name="Test", email=f"{role}@example.com", hashed_password="x", role=role)


def test_require_admin_allows_admin():
    admin = make_user("admin")

    assert require_admin(admin) is admin


def test_require_admin_rejects_normal_user_with_403():
    user = make_user("user")

    with pytest.raises(HTTPException) as error:
        require_admin(user)

    assert error.value.status_code == 403
    assert error.value.detail == "Admin access required"


def test_register_cannot_create_an_admin(client):
    response = client.post(
        "/api/auth/register",
        json={
            "name": "Sneaky",
            "email": "sneaky@example.com",
            "password": "secret123",
            "role": "admin",
        },
    )

    assert response.status_code == 201
    assert response.json()["role"] == "user"