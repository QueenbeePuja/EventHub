from datetime import datetime, timedelta, timezone

from jose import jwt

from app.security import ALGORITHM, SECRET_KEY


def register_and_login(client, email="puja@example.com", password="secret123"):
    """Helper: register a user, log in, and return (user_id, token)."""
    user_id = client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": email, "password": password},
    ).json()["id"]
    token = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    ).json()["access_token"]
    return user_id, token


def test_me_returns_logged_in_user(client):
    _, token = register_and_login(client)

    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})

    assert response.status_code == 200
    assert response.json()["email"] == "puja@example.com"


def test_me_without_token_is_rejected(client):
    response = client.get("/api/auth/me")

    assert response.status_code == 401


def test_me_with_garbage_token_is_rejected(client):
    response = client.get(
        "/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"}
    )

    assert response.status_code == 401


def test_me_with_expired_token_is_rejected(client):
    user_id, _ = register_and_login(client)
    expired_token = jwt.encode(
        {"sub": str(user_id), "exp": datetime.now(timezone.utc) - timedelta(minutes=1)},
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

    response = client.get(
        "/api/auth/me", headers={"Authorization": f"Bearer {expired_token}"}
    )

    assert response.status_code == 401