def seats_left(client, headers, code):
    """Read an event's current seats through the public list endpoint."""
    events = client.get("/api/events", headers=headers).json()
    return next(e["seats_available"] for e in events if e["code"] == code)


def book(client, headers, event_id, tickets):
    return client.post(
        f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers
    )


def test_user_can_book_tickets(client, user_headers, create_event):
    event = create_event("ROCK", ticket_price=500.0, seats_available=100)

    response = book(client, user_headers, event["id"], 2)

    assert response.status_code == 201
    body = response.json()
    assert body["event_id"] == event["id"]
    assert body["tickets"] == 2
    assert body["total_price"] == 1000.0
    assert body["status"] == "confirmed"
    assert "id" in body
    assert "booked_at" in body
    assert seats_left(client, user_headers, "ROCK") == 98


def test_booking_requires_login(client, create_event):
    event = create_event("ROCK")

    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1})

    assert response.status_code == 401


def test_booking_rejects_invalid_ticket_counts(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=100)

    for bad_value in (0, -1, 1.5, "two"):
        response = book(client, user_headers, event["id"], bad_value)
        assert response.status_code == 422, f"{bad_value!r} should be rejected"

    assert seats_left(client, user_headers, "ROCK") == 100


def test_booking_more_than_available_is_rejected(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=3)

    response = book(client, user_headers, event["id"], 4)

    assert response.status_code == 409
    assert response.json()["detail"] == "Not enough seats available"
    assert seats_left(client, user_headers, "ROCK") == 3


def test_booking_exactly_the_remaining_seats_succeeds(
    client, user_headers, create_event
):
    event = create_event("ROCK", seats_available=3)

    response = book(client, user_headers, event["id"], 3)

    assert response.status_code == 201
    assert seats_left(client, user_headers, "ROCK") == 0


def test_booking_a_sold_out_event_is_rejected(client, user_headers, create_event):
    event = create_event("ROCK", seats_available=0)

    response = book(client, user_headers, event["id"], 1)

    assert response.status_code == 409
    assert response.json()["detail"] == "Not enough seats available"


def test_booking_a_past_event_is_rejected(client, user_headers, admin_headers, create_event):
    event = create_event("OLD", starts_at="2020-01-01T10:00:00Z", seats_available=10)

    response = book(client, user_headers, event["id"], 1)

    assert response.status_code == 400
    assert response.json()["detail"] == "Event has already started"


def test_booking_an_unknown_event_returns_404(client, user_headers):
    response = book(client, user_headers, 9999, 1)

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"