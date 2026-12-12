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


def test_my_bookings_requires_login(client):
    assert client.get("/api/bookings/me").status_code == 401


def test_my_bookings_is_empty_for_a_new_user(client, user_headers):
    response = client.get("/api/bookings/me", headers=user_headers)

    assert response.status_code == 200
    assert response.json() == []


def test_my_bookings_shows_only_my_own_bookings(client, user_headers, create_event):
    event = create_event("ROCK")
    other_headers = new_user_headers(client, "other@example.com")
    book(client, user_headers, event["id"], 1)
    book(client, other_headers, event["id"], 3)

    mine = client.get("/api/bookings/me", headers=user_headers).json()
    theirs = client.get("/api/bookings/me", headers=other_headers).json()

    assert [b["tickets"] for b in mine] == [1]
    assert [b["tickets"] for b in theirs] == [3]


def test_my_bookings_lists_newest_first(client, user_headers, create_event):
    rock = create_event("ROCK")
    jazz = create_event("JAZZ")
    book(client, user_headers, rock["id"], 1)
    book(client, user_headers, jazz["id"], 1)

    response = client.get("/api/bookings/me", headers=user_headers)

    assert [b["event"]["code"] for b in response.json()] == ["JAZZ", "ROCK"]


def test_my_bookings_includes_event_details(client, user_headers, create_event):
    event = create_event("ROCK", name="Rock Night", venue="City Arena")
    book(client, user_headers, event["id"], 2)

    booking = client.get("/api/bookings/me", headers=user_headers).json()[0]

    assert booking["tickets"] == 2
    assert booking["status"] == "confirmed"
    assert booking["event"]["name"] == "Rock Night"
    assert booking["event"]["venue"] == "City Arena"
    assert booking["event"]["starts_at"] == "2030-03-10T18:00:00Z"


def test_booking_total_does_not_change_when_event_price_changes(
    client, user_headers, admin_headers, create_event
):
    event = create_event("ROCK", ticket_price=500.0)
    book(client, user_headers, event["id"], 2)

    client.put(
        f"/api/events/{event['id']}",
        json={
            "code": "ROCK",
            "name": "Rock Night",
            "venue": "City Arena",
            "category": "concert",
            "starts_at": "2030-03-10T18:00:00Z",
            "ticket_price": 900.0,
            "seats_available": 98,
        },
        headers=admin_headers,
    )

    booking = client.get("/api/bookings/me", headers=user_headers).json()[0]
    assert booking["total_price"] == 1000.0  # price at the time of booking
    assert booking["event"]["ticket_price"] == 900.0  # the event itself did change

    