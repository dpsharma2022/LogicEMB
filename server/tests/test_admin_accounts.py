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


def test_super_admin_can_update_admin_name_and_permissions(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    admin = make_user("managed@example.com", role="admin")
    headers = auth_header(super_admin)

    response = client.put(
        f"/api/v1/users/admin/admins/{admin.id}",
        json={"full_name": "Renamed Admin", "permissions": {"courses": {"read": True, "edit": False}}},
        headers=headers,
    )

    assert response.status_code == 200
    data = response.json()["data"]
    assert data["full_name"] == "Renamed Admin"
    assert data["permissions"] == {"courses": {"read": True, "edit": False}}


def test_super_admin_can_reset_admin_password(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    admin = make_user("reset.target@example.com", role="admin", password="OldPass123")
    headers = auth_header(super_admin)

    response = client.put(
        f"/api/v1/users/admin/admins/{admin.id}/password",
        json={"password": "BrandNewPass123"},
        headers=headers,
    )
    assert response.status_code == 200

    old_login = client.post(
        "/api/v1/auth/login",
        json={"email": "reset.target@example.com", "password": "OldPass123"},
    )
    new_login = client.post(
        "/api/v1/auth/login",
        json={"email": "reset.target@example.com", "password": "BrandNewPass123"},
    )
    assert old_login.status_code == 401
    assert new_login.status_code == 200


def test_unknown_permission_feature_is_rejected(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    admin = make_user("bad.perms@example.com", role="admin")

    response = client.put(
        f"/api/v1/users/admin/admins/{admin.id}",
        json={"permissions": {"not-a-feature": {"read": True}}},
        headers=auth_header(super_admin),
    )
    assert response.status_code == 422


def test_unknown_permission_action_is_rejected(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    admin = make_user("bad.action@example.com", role="admin")

    response = client.put(
        f"/api/v1/users/admin/admins/{admin.id}",
        json={"permissions": {"courses": {"publish": True}}},
        headers=auth_header(super_admin),
    )
    assert response.status_code == 422


def test_plain_admin_cannot_update_admin_accounts(client, make_user, auth_header):
    admin = make_user("plain.admin@example.com", role="admin")
    target = make_user("target@example.com", role="admin")
    headers = auth_header(admin)

    update = client.put(
        f"/api/v1/users/admin/admins/{target.id}",
        json={"full_name": "Nope Nope"},
        headers=headers,
    )
    reset = client.put(
        f"/api/v1/users/admin/admins/{target.id}/password",
        json={"password": "WhateverPass123"},
        headers=headers,
    )
    assert update.status_code == 403
    assert reset.status_code == 403


def test_update_targets_must_be_plain_admin_accounts(client, make_user, auth_header):
    super_admin = make_user(ADMIN_EMAIL, role="super_admin")
    member = make_user("member@example.com", role="user")
    headers = auth_header(super_admin)

    assert (
        client.put(
            f"/api/v1/users/admin/admins/{super_admin.id}",
            json={"full_name": "Self Rename"},
            headers=headers,
        ).status_code
        == 404
    )
    assert (
        client.put(
            f"/api/v1/users/admin/admins/{member.id}",
            json={"full_name": "Member Rename"},
            headers=headers,
        ).status_code
        == 404
    )
