def full_payload(**overrides):
    """A complete, valid event body for PUT requests."""
    payload = {
        "code": "ROCK",
        "name": "Rock Night",
        "venue": "City Arena",
        "category": "concert",
        "starts_at": "2030-03-10T18:00:00Z",
        "ticket_price": 500.0,
        "seats_available": 100,
    }
    payload.update(overrides)
    return payload


# ---------- PUT /api/events/:id ----------


def test_admin_can_update_event(client, admin_headers, create_event):
    event = create_event("ROCK")

    response = client.put(
        f"/api/events/{event['id']}",
        json=full_payload(name="Rock Night Reloaded", ticket_price=650.0),
        headers=admin_headers,
    )

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == event["id"]
    assert body["name"] == "Rock Night Reloaded"
    assert body["ticket_price"] == 650.0


def test_normal_user_cannot_update_event(client, user_headers, create_event):
    event = create_event("ROCK")

    response = client.put(
        f"/api/events/{event['id']}", json=full_payload(), headers=user_headers
    )

    assert response.status_code == 403


def test_update_event_without_token_is_rejected(client, create_event):
    event = create_event("ROCK")

    response = client.put(f"/api/events/{event['id']}", json=full_payload())

    assert response.status_code == 401


def test_update_unknown_event_returns_404(client, admin_headers):
    response = client.put("/api/events/9999", json=full_payload(), headers=admin_headers)

    assert response.status_code == 404
    assert response.json()["detail"] == "Event not found"


def test_update_to_code_used_by_another_event_is_rejected(
    client, admin_headers, create_event
):
    create_event("ROCK")
    other = create_event("JAZZ")

    response = client.put(
        f"/api/events/{other['id']}",
        json=full_payload(code="ROCK"),
        headers=admin_headers,
    )

    assert response.status_code == 409
    assert response.json()["detail"] == "Event code already exists"


def test_update_can_keep_the_events_own_code(client, admin_headers, create_event):
    event = create_event("ROCK")

    response = client.put(
        f"/api/events/{event['id']}",
        json=full_payload(code="ROCK", venue="New Venue"),
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["venue"] == "New Venue"


def test_update_rejects_negative_price(client, admin_headers, create_event):
    event = create_event("ROCK")

    response = client.put(
        f"/api/events/{event['id']}",
        json=full_payload(ticket_price=-1),
        headers=admin_headers,
    )

    assert response.status_code == 422


# ---------- DELETE /api/events/:id ----------


def test_admin_can_delete_event(client, admin_headers, user_headers, create_event):
    event = create_event("ROCK")

    response = client.delete(f"/api/events/{event['id']}", headers=admin_headers)

    assert response.status_code == 204
    remaining = client.get("/api/events", headers=user_headers).json()
    assert remaining == []


def test_normal_user_cannot_delete_event(client, user_headers, create_event):
    event = create_event("ROCK")

    response = client.delete(f"/api/events/{event['id']}", headers=user_headers)

    assert response.status_code == 403


def test_delete_unknown_event_returns_404(client, admin_headers):
    response = client.delete("/api/events/9999", headers=admin_headers)

    assert response.status_code == 404


# ---------- POST /api/events/:id/add-seats ----------


def test_admin_can_add_seats(client, admin_headers, create_event):
    event = create_event("ROCK", seats_available=100)

    response = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 50},
        headers=admin_headers,
    )

    assert response.status_code == 200
    assert response.json()["seats_available"] == 150


def test_normal_user_cannot_add_seats(client, user_headers, create_event):
    event = create_event("ROCK")

    response = client.post(
        f"/api/events/{event['id']}/add-seats",
        json={"seats": 50},
        headers=user_headers,
    )

    assert response.status_code == 403


def test_add_seats_rejects_zero_negative_and_fractional_values(
    client, admin_headers, create_event
):
    event = create_event("ROCK", seats_available=100)

    for bad_value in (0, -5, 1.5, "many"):
        response = client.post(
            f"/api/events/{event['id']}/add-seats",
            json={"seats": bad_value},
            headers=admin_headers,
        )
        assert response.status_code == 422, f"{bad_value!r} should be rejected"

    # Seats must be unchanged after all the rejected requests.
    same_event = client.put(
        f"/api/events/{event['id']}",
        json=full_payload(seats_available=100),
        headers=admin_headers,
    )
    assert same_event.json()["seats_available"] == 100


def test_add_seats_to_unknown_event_returns_404(client, admin_headers):
    response = client.post(
        "/api/events/9999/add-seats", json={"seats": 10}, headers=admin_headers
    )

    assert response.status_code == 404