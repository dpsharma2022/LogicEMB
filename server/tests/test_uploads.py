"""Unit tests for DB-backed image uploads."""

from app.core.config import settings

ADMIN_EMAIL = settings.ADMIN_EMAIL.lower()

# Minimal 1x1 PNG — the API stores bytes verbatim and only inspects the
# declared content type, so this stands in for a real screenshot.
PNG_BYTES = bytes.fromhex(
    "89504e470d0a1a0a0000000d494844520000000100000001080600000"
    "01f15c4890000000a49444154789c6360000002000100ffff030000"
    "06000557bfabd40000000049454e44ae426082"
)


def test_admin_can_upload_and_fetch_image(client, make_user, auth_header):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["url"] == f"/uploads/image/{data['id']}"

    fetched = client.get(f"/api/v1/uploads/image/{data['id']}")
    assert fetched.status_code == 200
    assert fetched.content == PNG_BYTES
    assert fetched.headers["content-type"] == "image/png"
    assert "immutable" in fetched.headers["cache-control"]


def test_super_admin_can_upload_image(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(super_admin),
    )
    assert response.status_code == 200
    assert response.json()["data"]["id"] > 0


def test_anonymous_upload_is_rejected(client):
    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
    )
    assert response.status_code == 401


def test_regular_user_upload_is_forbidden(client, make_user, auth_header):
    member = make_user("member@example.com", role="user")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("shot.png", PNG_BYTES, "image/png")},
        headers=auth_header(member),
    )
    assert response.status_code == 403


def test_unsupported_mime_type_is_rejected(client, make_user, auth_header):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("notes.txt", b"just text", "text/plain")},
        headers=auth_header(admin),
    )
    assert response.status_code == 400


def test_empty_file_is_rejected(client, make_user, auth_header):
    admin = make_user("uploader@example.com", role="admin")

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("empty.png", b"", "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 400


def test_oversized_file_is_rejected(client, make_user, auth_header):
    admin = make_user("uploader@example.com", role="admin")
    oversized = b"\x00" * (5 * 1024 * 1024 + 1)

    response = client.post(
        "/api/v1/uploads/image",
        files={"file": ("huge.png", oversized, "image/png")},
        headers=auth_header(admin),
    )
    assert response.status_code == 413


def test_missing_image_returns_404(client):
    assert client.get("/api/v1/uploads/image/999999").status_code == 404
