"""Unit tests for super-admin admin-account management (request #6)."""

from app.core.config import settings

ADMIN_EMAIL = settings.ADMIN_EMAIL.lower()


def test_super_admin_can_create_list_and_delete_admin(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    headers = auth_header(super_admin)

    created = client.post(
        "/api/v1/users/admin/admins",
        json={"full_name": "Second Admin", "email": "second.admin@example.com", "password": "AdminPass123"},
        headers=headers,
    )
    assert created.status_code == 201
    payload = created.json()["data"]
    assert payload["email"] == "second.admin@example.com"
    assert payload["role"] == "admin"
    admin_id = payload["id"]

    listed = client.get("/api/v1/users/admin/admins", headers=headers)
    assert listed.status_code == 200
    assert [row["email"] for row in listed.json()["data"]] == ["second.admin@example.com"]

    deleted = client.delete(f"/api/v1/users/admin/admins/{admin_id}", headers=headers)
    assert deleted.status_code == 200

    after = client.get("/api/v1/users/admin/admins", headers=headers)
    assert after.json()["data"] == []


def test_duplicate_admin_email_is_rejected(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    headers = auth_header(super_admin)
    body = {"full_name": "Dup Admin", "email": "dup@example.com", "password": "AdminPass123"}

    assert client.post("/api/v1/users/admin/admins", json=body, headers=headers).status_code == 201
    assert client.post("/api/v1/users/admin/admins", json=body, headers=headers).status_code == 409


def test_plain_admin_cannot_manage_admin_accounts(client, make_user, auth_header):
    admin = make_user("plain.admin@example.com", role="admin")
    headers = auth_header(admin)

    assert client.get("/api/v1/users/admin/admins", headers=headers).status_code == 403
    assert (
        client.post(
            "/api/v1/users/admin/admins",
            json={"full_name": "X Admin", "email": "x@example.com", "password": "AdminPass123"},
            headers=headers,
        ).status_code
        == 403
    )


def test_regular_user_cannot_manage_admin_accounts(client, make_user, auth_header):
    member = make_user("member@example.com", role="user")
    assert client.get("/api/v1/users/admin/admins", headers=auth_header(member)).status_code == 403


def test_super_admin_and_member_accounts_cannot_be_deleted(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    member = make_user("member@example.com", role="user")
    headers = auth_header(super_admin)

    assert client.delete(f"/api/v1/users/admin/admins/{super_admin.id}", headers=headers).status_code == 404
    assert client.delete(f"/api/v1/users/admin/admins/{member.id}", headers=headers).status_code == 404


def test_admin_list_users_is_available_to_both_admin_roles(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    admin = make_user("plain.admin@example.com", role="admin")
    member = make_user("member@example.com", role="user")

    super_rows = client.get("/api/v1/users/admin/list", headers=auth_header(super_admin))
    admin_rows = client.get("/api/v1/users/admin/list", headers=auth_header(admin))

    assert super_rows.status_code == 200
    assert admin_rows.status_code == 200
    # Members are visible too — this is what powers the admin "All Users" table.
    assert member.email in [row["email"] for row in super_rows.json()["data"]]
