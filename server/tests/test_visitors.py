"""Unit tests for the cookie-consent visitor analytics (request #3)."""

import uuid

from app.core.jwt import create_access_token


def test_consented_visitor_is_recorded_and_counted(client):
    visitor_id = str(uuid.uuid4())

    first = client.post(
        "/api/v1/visitors/count",
        json={"visitor_id": visitor_id, "browser": "Chrome", "landing_page": "/courses"},
    )
    assert first.status_code == 200
    assert first.json()["count"] == 1

    # Re-visiting with the same id must not create a second record.
    second = client.post("/api/v1/visitors/count", json={"visitor_id": visitor_id})
    assert second.json()["count"] == 1

    assert client.get("/api/v1/visitors/count").json()["count"] == 1


def test_invalid_visitor_id_is_rejected(client):
    response = client.post("/api/v1/visitors/count", json={"visitor_id": "not-a-uuid"})
    assert response.status_code == 422


def test_visitor_admin_list_requires_admin(client, make_user):
    assert client.get("/api/v1/visitors/admin").status_code in (401, 403)

    member = make_user("member@example.com", role="user")
    member_headers = {"Authorization": f"Bearer {create_access_token({'sub': str(member.id)})}"}
    assert client.get("/api/v1/visitors/admin", headers=member_headers).status_code == 403


def test_consented_visitor_appears_in_admin_list(client, make_user):
    """Regression: the admin list used to return raw ORM rows and blew up with a 500."""
    visitor_id = str(uuid.uuid4())
    client.post(
        "/api/v1/visitors/count",
        json={
            "visitor_id": visitor_id,
            "browser": "Chrome",
            "language": "en-IN",
            "timezone": "Asia/Kolkata",
            "screen_size": "1920x1080",
            "landing_page": "/courses",
            "referrer": "https://www.google.com/",
        },
    )

    admin = make_user("admin@example.com", role="admin")
    headers = {"Authorization": f"Bearer {create_access_token({'sub': str(admin.id)})}"}

    response = client.get("/api/v1/visitors/admin", headers=headers)

    assert response.status_code == 200
    rows = response.json()
    assert len(rows) == 1
    row = rows[0]
    assert row["browser"] == "Chrome"
    assert row["timezone"] == "Asia/Kolkata"
    assert row["landing_page"] == "/courses"
    assert isinstance(row["first_seen_at"], str)
