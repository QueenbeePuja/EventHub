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