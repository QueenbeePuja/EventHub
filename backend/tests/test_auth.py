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