def test_cors_allows_the_frontend_origin(client):
    response = client.options(
        "/api/events",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "authorization",
        },
    )

    assert response.headers["access-control-allow-origin"] == "http://localhost:5173"