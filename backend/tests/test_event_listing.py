import pytest


@pytest.fixture
def create_event(client, admin_headers):
    """Factory fixture: create an event through the API as an admin."""

    def _create(code, **overrides):
        payload = {
            "code": code,
            "name": "Rock Night",
            "venue": "City Arena",
            "category": "concert",
            "starts_at": "2030-03-10T18:00:00Z",
            "ticket_price": 500.0,
            "seats_available": 100,
        }
        payload.update(overrides)
        response = client.post("/api/events", json=payload, headers=admin_headers)
        assert response.status_code == 201
        return response.json()

    return _create


@pytest.fixture
def sample_events(create_event):
    """Three upcoming events that differ in every searchable field."""
    create_event("ROCK")
    create_event(
        "TECH",
        name="Python Conference",
        venue="Tech Park",
        category="conference",
        starts_at="2030-04-15T18:00:00Z",
        ticket_price=1500.0,
    )
    create_event(
        "FOOT",
        name="Football Final",
        venue="National Stadium",
        category="sports",
        starts_at="2030-05-20T18:00:00Z",
        ticket_price=800.0,
    )


def codes(response):
    """Event codes in the order the API returned them."""
    return [event["code"] for event in response.json()]


# ---------- GET /api/events ----------


def test_list_events_requires_login(client):
    assert client.get("/api/events").status_code == 401


def test_list_events_returns_upcoming_events_soonest_first(
    client, user_headers, create_event
):
    create_event("LATE", starts_at="2030-06-01T18:00:00Z")
    create_event("SOON", starts_at="2030-02-01T18:00:00Z")

    response = client.get("/api/events", headers=user_headers)

    assert response.status_code == 200
    assert codes(response) == ["SOON", "LATE"]


def test_list_events_excludes_past_events(client, user_headers, create_event):
    create_event("OLD", starts_at="2020-01-01T10:00:00Z")
    create_event("NEW")

    response = client.get("/api/events", headers=user_headers)

    assert codes(response) == ["NEW"]


def test_list_events_keeps_sold_out_events(client, user_headers, create_event):
    create_event("FULL", seats_available=0)

    response = client.get("/api/events", headers=user_headers)

    assert codes(response) == ["FULL"]
    assert response.json()[0]["seats_available"] == 0


# ---------- GET /api/events/search ----------


def test_search_requires_login(client):
    assert client.get("/api/events/search").status_code == 401


def test_search_without_filters_returns_all_upcoming_events(
    client, user_headers, sample_events
):
    response = client.get("/api/events/search", headers=user_headers)

    assert codes(response) == ["ROCK", "TECH", "FOOT"]


def test_search_by_name_is_partial_and_case_insensitive(
    client, user_headers, sample_events
):
    response = client.get(
        "/api/events/search", params={"name": "pYtHoN"}, headers=user_headers
    )

    assert codes(response) == ["TECH"]


def test_search_by_venue_is_partial(client, user_headers, sample_events):
    response = client.get(
        "/api/events/search", params={"venue": "stadium"}, headers=user_headers
    )

    assert codes(response) == ["FOOT"]


def test_search_by_category_ignores_case(client, user_headers, sample_events):
    response = client.get(
        "/api/events/search", params={"category": "SPORTS"}, headers=user_headers
    )

    assert codes(response) == ["FOOT"]


def test_search_by_price_range(client, user_headers, sample_events):
    both = client.get(
        "/api/events/search",
        params={"min_price": 600, "max_price": 1000},
        headers=user_headers,
    )
    only_min = client.get(
        "/api/events/search", params={"min_price": 1000}, headers=user_headers
    )

    assert codes(both) == ["FOOT"]
    assert codes(only_min) == ["TECH"]


def test_search_by_date_range_includes_both_end_days(
    client, user_headers, sample_events
):
    april = client.get(
        "/api/events/search",
        params={"from_date": "2030-04-01", "to_date": "2030-04-30"},
        headers=user_headers,
    )
    single_day = client.get(
        "/api/events/search",
        params={"from_date": "2030-04-15", "to_date": "2030-04-15"},
        headers=user_headers,
    )

    assert codes(april) == ["TECH"]
    assert codes(single_day) == ["TECH"]


def test_search_combines_filters(client, user_headers, sample_events):
    matching = client.get(
        "/api/events/search",
        params={"category": "concert", "max_price": 600},
        headers=user_headers,
    )
    not_matching = client.get(
        "/api/events/search",
        params={"category": "concert", "max_price": 400},
        headers=user_headers,
    )

    assert codes(matching) == ["ROCK"]
    assert codes(not_matching) == []


def test_search_excludes_past_events(client, user_headers, create_event):
    create_event("OLD", starts_at="2020-01-01T10:00:00Z")

    response = client.get("/api/events/search", headers=user_headers)

    assert codes(response) == []


def test_search_rejects_negative_price(client, user_headers):
    response = client.get(
        "/api/events/search", params={"min_price": -5}, headers=user_headers
    )

    assert response.status_code == 422