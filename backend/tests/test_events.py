from datetime import datetime, timedelta, timezone


def event_payload(**overrides):
    """A valid event payload; override any field to test a rule."""
    payload = {
        "code": "CONC-001",
        "name": "Rock Night",
        "venue": "City Arena",
        "category": "concert",
        "starts_at": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
        "ticket_price": 499.0,
        "seats_available": 100,
    }
    payload.update(overrides)
    return payload


def test_admin_can_create_event(client, admin_headers):
    response = client.post("/api/events", json=event_payload(), headers=admin_headers)

    assert response.status_code == 201
    body = response.json()
    assert body["code"] == "CONC-001"
    assert body["name"] == "Rock Night"
    assert body["venue"] == "City Arena"
    assert body["category"] == "concert"
    assert body["ticket_price"] == 499.0
    assert body["seats_available"] == 100
    assert "id" in body


def test_normal_user_cannot_create_event(client, user_headers):
    response = client.post("/api/events", json=event_payload(), headers=user_headers)

    assert response.status_code == 403


def test_create_event_without_token_is_rejected(client):
    response = client.post("/api/events", json=event_payload())

    assert response.status_code == 401


def test_duplicate_event_code_is_rejected(client, admin_headers):
    client.post("/api/events", json=event_payload(), headers=admin_headers)

    response = client.post(
        "/api/events", json=event_payload(name="Another Show"), headers=admin_headers
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Event code already exists"


def test_create_event_rejects_negative_price(client, admin_headers):
    response = client.post(
        "/api/events", json=event_payload(ticket_price=-1), headers=admin_headers
    )

    assert response.status_code == 422


def test_create_event_rejects_negative_seats(client, admin_headers):
    response = client.post(
        "/api/events", json=event_payload(seats_available=-5), headers=admin_headers
    )

    assert response.status_code == 422