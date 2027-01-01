"""Unit tests for the admin password-reset flow (request #5).

The admin must NEVER be asked for an email address — the server resolves the
admin mailbox from ``settings.ADMIN_EMAIL``. These tests lock that behaviour in.
"""

from sqlalchemy import select

from app.core.config import settings
from app.core.security import verify_password
from app.models.otp import OTPVerification
from app.models.user import User

ADMIN_EMAIL = settings.ADMIN_EMAIL.lower()


def _latest_otp(db_session, email: str) -> str:
    return db_session.scalars(
        select(OTPVerification)
        .where(OTPVerification.email == email, OTPVerification.purpose == "password_reset")
        .order_by(OTPVerification.id.desc())
    ).first().otp


def test_admin_forgot_password_needs_no_email(client, make_user, db_session):
    make_user(ADMIN_EMAIL, role="super_admin", full_name="Super Admin")

    # No request body at all — the endpoint must accept it.
    response = client.post("/api/v1/auth/admin/forgot-password")

    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert "admin email" in body["message"].lower()

    stored = db_session.scalars(
        select(OTPVerification).where(OTPVerification.email == ADMIN_EMAIL)
    ).all()
    assert len(stored) == 1


def test_admin_forgot_password_404_when_admin_missing(client):
    response = client.post("/api/v1/auth/admin/forgot-password")
    assert response.status_code == 404
    assert "not configured" in response.json()["message"].lower()


def test_admin_reset_password_rejects_bad_otp(client, make_user):
    make_user(ADMIN_EMAIL, role="super_admin")

    response = client.post(
        "/api/v1/auth/admin/reset-password",
        json={"otp": "000000", "new_password": "BrandNewPass1"},
    )

    assert response.status_code == 400


def test_admin_reset_password_succeeds_with_valid_otp(client, make_user, db_session):
    make_user(ADMIN_EMAIL, role="super_admin", password="OldPassword1")

    client.post("/api/v1/auth/admin/forgot-password")
    otp = _latest_otp(db_session, ADMIN_EMAIL)

    response = client.post(
        "/api/v1/auth/admin/reset-password",
        json={"otp": otp, "new_password": "BrandNewPass1"},
    )

    assert response.status_code == 200
    admin = db_session.scalar(select(User).where(User.email == ADMIN_EMAIL))
    db_session.refresh(admin)
    assert verify_password("BrandNewPass1", admin.hashed_password)


def test_admin_reset_never_trusts_a_client_supplied_email(client, make_user, db_session):
    """An attacker submitting their own email must not be able to reset the admin."""
    attacker = make_user("attacker@example.com", role="user", password="AttackerPass1")
    admin = make_user(ADMIN_EMAIL, role="super_admin", password="OriginalPass1")

    client.post("/api/v1/auth/admin/forgot-password")
    otp = _latest_otp(db_session, ADMIN_EMAIL)

    response = client.post(
        "/api/v1/auth/admin/reset-password",
        json={"otp": otp, "new_password": "BrandNewPass1", "email": "attacker@example.com"},
    )

    assert response.status_code == 200
    db_session.refresh(admin)
    db_session.refresh(attacker)
    # The admin password changed, the attacker's did not.
    assert verify_password("BrandNewPass1", admin.hashed_password)
    assert verify_password("AttackerPass1", attacker.hashed_password)
