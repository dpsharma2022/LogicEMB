"""Unit tests for the per-admin permission helper and its enforcement."""

from types import SimpleNamespace

from app.core.config import settings
from app.core.permissions import has_permission

ADMIN_EMAIL = settings.ADMIN_EMAIL.lower()


def _user(role: str = "admin", permissions=None):
    return SimpleNamespace(role=role, permissions=permissions)


def test_super_admin_always_has_permission():
    user = _user(role="super_admin", permissions={"courses": {"read": False}})
    assert has_permission(user, "courses", "read") is True
    assert has_permission(user, "anything", "delete") is True


def test_missing_permissions_map_means_full_access():
    assert has_permission(_user(permissions=None), "courses", "delete") is True
    assert has_permission(_user(permissions={}), "courses", "delete") is True


def test_explicit_false_denies_permission():
    user = _user(permissions={"courses": {"read": False}})
    assert has_permission(user, "courses", "read") is False


def test_explicit_true_allows_permission():
    user = _user(permissions={"courses": {"read": True}})
    assert has_permission(user, "courses", "read") is True


def test_feature_absent_from_map_allows_permission():
    user = _user(permissions={"courses": {"read": False}})
    assert has_permission(user, "tutorials", "read") is True


def test_restricted_admin_is_blocked_on_that_feature(client, make_user, auth_header, db_session):
    limited = make_user("limited@example.com", role="admin")
    limited.permissions = {"tutorials": {"read": False, "edit": False, "delete": False}}
    db_session.commit()

    blocked = client.get("/api/v1/tutorials/admin/all", headers=auth_header(limited))
    assert blocked.status_code == 403

    unrestricted = make_user("unrestricted@example.com", role="admin")
    allowed = client.get("/api/v1/tutorials/admin/all", headers=auth_header(unrestricted))
    assert allowed.status_code == 200
