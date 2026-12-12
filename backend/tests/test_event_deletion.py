def book(client, headers, event_id, tickets):
    return client.post(
        f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers
    )


def event_codes(client, headers):
    return [e["code"] for e in client.get("/api/events", headers=headers).json()]


def test_cannot_delete_event_that_has_bookings(
    client, admin_headers, user_headers, create_event
):
    event = create_event("ROCK")
    book(client, user_headers, event["id"], 1)

    response = client.delete(f"/api/events/{event['id']}", headers=admin_headers)

    assert response.status_code == 409
    assert response.json()["detail"] == "Cannot delete an event that has bookings"
    assert event_codes(client, user_headers) == ["ROCK"]


def test_cannot_delete_event_whose_bookings_were_all_cancelled(
    client, admin_headers, user_headers, create_event
):
    event = create_event("ROCK")
    booking = book(client, user_headers, event["id"], 1).json()
    client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)

    response = client.delete(f"/api/events/{event['id']}", headers=admin_headers)

    assert response.status_code == 409
    # The user's booking history must still load correctly.
    mine = client.get("/api/bookings/me", headers=user_headers)
    assert mine.status_code == 200
    assert len(mine.json()) == 1