def new_user_headers(client, email):
    """Register and log in an extra user; return their auth headers."""
    client.post(
        "/api/auth/register",
        json={"name": "Other", "email": email, "password": "secret123"},
    )
    token = client.post(
        "/api/auth/login", json={"email": email, "password": "secret123"}
    ).json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def book(client, headers, event_id, tickets):
    return client.post(
        f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers
    )


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def seats_left(client, headers, code):
    events = client.get("/api/events", headers=headers).json()
    return next(e["seats_available"] for e in events if e["code"] == code)


def test_cancel_requires_login(client):
    response = client.post("/api/bookings/1/cancel")

    assert response.status_code == 401


def test_owner_can_cancel_and_seats_are_returned(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=100)
    booking = book(client, user_headers, event["id"], 3).json()
    assert seats_left(client, user_headers, "ROCK") == 97

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert seats_left(client, user_headers, "ROCK") == 100


def test_cancelled_booking_still_appears_in_my_bookings(
    client, user_headers, create_event
):
    event = create_event("ROCK")
    booking = book(client, user_headers, event["id"], 1).json()
    cancel(client, user_headers, booking["id"])

    bookings = client.get("/api/bookings/me", headers=user_headers).json()

    assert [b["status"] for b in bookings] == ["cancelled"]


def test_cannot_cancel_someone_elses_booking(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=100)
    booking = book(client, user_headers, event["id"], 2).json()
    other_headers = new_user_headers(client, "other@example.com")

    response = cancel(client, other_headers, booking["id"])

    assert response.status_code == 403
    assert response.json()["detail"] == "You can only cancel your own bookings"
    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert mine[0]["status"] == "confirmed"
    assert seats_left(client, user_headers, "ROCK") == 98


def test_cannot_cancel_twice(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=100)
    booking = book(client, user_headers, event["id"], 2).json()
    cancel(client, user_headers, booking["id"])

    second = cancel(client, user_headers, booking["id"])

    assert second.status_code == 409
    assert second.json()["detail"] == "Booking is already cancelled"
    # Seats must be returned only once.
    assert seats_left(client, user_headers, "ROCK") == 100


def test_cancel_unknown_booking_returns_404(client, user_headers):
    response = cancel(client, user_headers, 9999)

    assert response.status_code == 404
    assert response.json()["detail"] == "Booking not found"


def test_cannot_cancel_after_the_event_has_started(
    client, user_headers, admin_headers, create_event
):
    event = create_event("ROCK", seats_available=100)
    booking = book(client, user_headers, event["id"], 2).json()

    # The admin moves the event into the past (our PUT allows it).
    client.put(
        f"/api/events/{event['id']}",
        json={
            "code": "ROCK",
            "name": "Rock Night",
            "venue": "City Arena",
            "category": "concert",
            "starts_at": "2020-01-01T10:00:00Z",
            "ticket_price": 500.0,
            "seats_available": 98,
        },
        headers=admin_headers,
    )

    response = cancel(client, user_headers, booking["id"])

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"
    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert mine[0]["status"] == "confirmed"