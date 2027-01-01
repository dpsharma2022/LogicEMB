"""Unit tests for Cloudinary-backed admin image uploads."""

import pytest
from fastapi import HTTPException

from app.core.config import settings

ADMIN_EMAIL = settings.ADMIN_EMAIL.lower()

FAKE_URL = "https://res.cloudinary.com/xkbv02xw/image/upload/v1/demo.png"

# Minimal 1x1 PNG — the API only inspects the declared content type, so this
# stands in for a real screenshot.
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d494844520000000100000001080600000"
    "01f15c4890000000a49444154789c6360000002000100ffff030000"
    "06000557bfabd40000000049454e44ae426082"
)


@pytest.fixture()
def fake_upload(monkeypatch):
    monkeypatch.setattr("app.api.routes.uploads.upload_image", lambda *a, **k: FAKE_URL)
    return FAKE_URL


def test_admin_can_upload(client, make_user, auth_header, fake_upload):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 200
    assert response.json()["data"]["url"] == FAKE_URL


def test_super_admin_can_upload_image(client, make_user, auth_header, fake_upload):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(super_admin),
    )
    assert response.status_code == 200
    assert response.json()["data"]["url"] == FAKE_URL


def test_anonymous_upload_is_rejected(client, fake_upload):
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
    )
    assert response.status_code == 401


def test_regular_user_upload_is_forbidden(client, make_user, auth_header, fake_upload):
    member = make_user("member@example.com", role="user")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(member),
    )
    assert response.status_code == 403


def test_unsupported_mime_type_is_rejected(client, make_user, auth_header, fake_upload):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("notes.txt", b"just text", "text/plain")},
        headers=auth_header(admin),
    )
    assert response.status_code == 400


def test_empty_file_is_rejected(client, make_user, auth_header, fake_upload):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("empty.png", b"", "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 400


def test_oversized_file_is_rejected(client, make_user, auth_header, fake_upload):
    admin = make_user("uploader@example.com", role="admin")
    oversized = b"\x00" * (5 * 1024 * 1024 + 1)

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("huge.png", oversized, "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 413


def test_upload_returns_503_when_storage_unconfigured(client, make_user, auth_header, monkeypatch):
    admin = make_user("uploader@example.com", role="admin")

    def _raise(*args, **kwargs):
        raise HTTPException(status_code=503, detail="Image storage is not configured.")

    monkeypatch.setattr("app.api.routes.uploads.upload_image", _raise)

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 503


def test_missing_image_returns_404(client):
    assert client.get("/api/v1/uploads/image/999999").status_code == 404
