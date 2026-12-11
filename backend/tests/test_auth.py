from jose import jwt

from app.security import ALGORITHM, SECRET_KEY

def test_register_creates_user(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": "puja@example.com", "password": "secret123"},
    )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "Puja"
    assert body["email"] == "puja@example.com"
    assert body["role"] == "user"
    assert "id" in body
    assert "password" not in body
    assert "hashed_password" not in body

def test_register_duplicate_email_is_rejected(client):
    payload = {"name": "Puja", "email": "puja@example.com", "password": "secret123"}
    client.post("/api/auth/register", json=payload)

    response = client.post("/api/auth/register", json=payload)

    assert response.status_code == 409
    assert response.json()["detail"] == "Email already registered"


def test_register_rejects_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": "not-an-email", "password": "secret123"},
    )

    assert response.status_code == 422


def test_register_rejects_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": "puja@example.com", "password": "123"},
    )

    assert response.status_code == 422

def register_user(client, email="puja@example.com", password="secret123"):
    """Helper: register a user and return the response."""
    return client.post(
        "/api/auth/register",
        json={"name": "Puja", "email": email, "password": password},
    )


def test_login_returns_valid_token(client):
    user_id = register_user(client).json()["id"]

    response = client.post(
        "/api/auth/login",
        json={"email": "puja@example.com", "password": "secret123"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    claims = jwt.decode(body["access_token"], SECRET_KEY, algorithms=[ALGORITHM])
    assert claims["sub"] == str(user_id)


def test_login_with_wrong_password_is_rejected(client):
    register_user(client)

    response = client.post(
        "/api/auth/login",
        json={"email": "puja@example.com", "password": "wrong-password"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_login_with_unknown_email_is_rejected(client):
    response = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "secret123"},
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"