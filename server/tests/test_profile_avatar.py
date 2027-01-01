"""Tests for the user profile avatar upload endpoint (offline)."""

import pytest

FAKE_URL = "https://res.cloudinary.com/xkbv02xw/image/upload/v1/avatar.png"

# Minimal 1x1 PNG — the API only inspects the declared content type.
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d494844520000000100000001080600000"
    "01f15c4890000000a49444154789c6360000002000100ffff030000"
    "06000557bfabd40000000049454e44ae426082"
)


@pytest.fixture()
def fake_upload(monkeypatch):
    monkeypatch.setattr("app.api.routes.users.upload_image", lambda *a, **k: FAKE_URL)
    return FAKE_URL


def test_member_can_update_avatar(client, make_user, auth_header, fake_upload):
    member = make_user("member@example.com", role="user")

    response = client.put(
        "/api/v1/users/profile/avatar",
        files={"file": ("avatar.png", PNG_BYTES, "image/png")},
        headers=auth_header(member),
    )
    assert response.status_code == 200
    assert response.json()["data"]["avatar_url"] == FAKE_URL

    profile = client.get("/api/v1/users/profile", headers=auth_header(member))
    assert profile.status_code == 200
    assert profile.json()["data"]["avatar_url"] == FAKE_URL


def test_anonymous_avatar_upload_is_rejected(client, fake_upload):
    response = client.put(
        "/api/v1/users/profile/avatar",
        files={"file": ("avatar.png", PNG_BYTES, "image/png")},
    )
    assert response.status_code == 401


def test_non_image_avatar_is_rejected(client, make_user, auth_header, fake_upload):
    member = make_user("member@example.com", role="user")

    response = client.put(
        "/api/v1/users/profile/avatar",
        files={"file": ("notes.txt", b"just text", "text/plain")},
        headers=auth_header(member),
    )
    assert response.status_code == 400
