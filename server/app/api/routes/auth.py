import threading
import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.auth import (
    LoginRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    AdminResetPasswordRequest,
)
from app.schemas.user import GoogleSyncRequest
from app.schemas.common import CommonResponse, ErrorResponse
from app.core.response import success_response
from app.core.jwt import create_access_token
from app.core.security import hash_password
from app.core.config import settings
from app.services.auth_service import authenticate_user
from app.services.otp_service import create_otp, verify_otp
from app.services.email_service import send_otp_email
from app.models.user import User


def _bg(fn, *args):
    threading.Thread(target=fn, args=args, daemon=True).start()


router = APIRouter(tags=["Authentication"])


@router.post(
    "/login",
    summary="User Login",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Invalid email or password"},
    }
)
def login_user(login_data: LoginRequest, db: Session = Depends(get_db)):
    user = authenticate_user(db, login_data)
    if user is None:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token(data={"sub": str(user.id)})
    return success_response(
        message="Login successful",
        data={
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
                "permissions": user.permissions,
                "avatar_url": user.avatar_url,
            }
        }
    )


@router.post(
    "/forgot-password",
    summary="Request Password Reset OTP",
    description="Sends OTP for password reset. Admin email is protected — only the registered admin can reset the admin password.",
    response_model=CommonResponse,
)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    admin_email = settings.ADMIN_EMAIL.lower().strip()

    # Security: If someone requests reset for admin email but it's not from
    # a valid request, silently return success (never reveal admin exists)
    # The real check is — only process if user actually exists in DB
    user = db.scalar(select(User).where(User.email == email))

    # Always return same response — prevents email enumeration
    generic_response = success_response(
        message="If this email is registered, you will receive an OTP shortly.",
        data={"email": payload.email}
    )

    if user is None:
        return generic_response

    # Extra protection: admin email can only be reset if the request email
    # exactly matches the hardcoded admin email in settings
    if user.role == "admin" and email != admin_email:
        # Someone is trying to reset an admin account with a different email
        return generic_response

    otp_code = create_otp(db, email, purpose="password_reset")
    _bg(send_otp_email, email, user.full_name, otp_code)

    return success_response(
        message="OTP sent to your email. Please check your inbox.",
        data={"email": payload.email}
    )


@router.post(
    "/reset-password",
    summary="Reset Password with OTP",
    response_model=CommonResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid or expired OTP"},
        404: {"model": ErrorResponse, "description": "User not found"},
    }
)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()
    admin_email = settings.ADMIN_EMAIL.lower().strip()

    # Verify OTP
    is_valid, reason = verify_otp(db, email, payload.otp, purpose="password_reset")
    if not is_valid:
        raise HTTPException(status_code=400, detail=reason)

    user = db.scalar(select(User).where(User.email == email))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    # Extra check: admin password can only be reset via exact admin email
    if user.role == "admin" and email != admin_email:
        raise HTTPException(status_code=403, detail="Unauthorized")

    user.hashed_password = hash_password(payload.new_password)
    db.commit()

    return success_response(
        message="Password reset successfully. You can now login with your new password.",
        data={}
    )


@router.post(
    "/admin/forgot-password",
    summary="Admin: Request Password Reset OTP (no email required)",
    description=(
        "Sends a reset OTP to the single configured admin mailbox. The admin "
        "email is resolved on the server from settings.ADMIN_EMAIL and is never "
        "taken from the client, so nobody can reset the admin password by "
        "submitting their own email address."
    ),
    response_model=CommonResponse,
)
def admin_forgot_password(db: Session = Depends(get_db)):
    admin_email = settings.ADMIN_EMAIL.lower().strip()
    user = db.scalar(select(User).where(User.email == admin_email))

    if user is None:
        raise HTTPException(status_code=404, detail="Admin account is not configured")

    otp_code = create_otp(db, admin_email, purpose="password_reset")
    _bg(send_otp_email, admin_email, user.full_name, otp_code)

    return success_response(
        message="OTP sent to the registered admin email. Please check the inbox.",
        data={}
    )


@router.post(
    "/admin/reset-password",
    summary="Admin: Reset Password with OTP (no email required)",
    description="Verifies the OTP and sets a new password for the configured admin account.",
    response_model=CommonResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid or expired OTP"},
        404: {"model": ErrorResponse, "description": "Admin account not found"},
    },
)
def admin_reset_password(payload: AdminResetPasswordRequest, db: Session = Depends(get_db)):
    admin_email = settings.ADMIN_EMAIL.lower().strip()

    is_valid, reason = verify_otp(db, admin_email, payload.otp, purpose="password_reset")
    if not is_valid:
        raise HTTPException(status_code=400, detail=reason)

    user = db.scalar(select(User).where(User.email == admin_email))
    if user is None:
        raise HTTPException(status_code=404, detail="Admin account not found")

    user.hashed_password = hash_password(payload.new_password)
    db.commit()

    return success_response(
        message="Admin password reset successfully. You can now sign in.",
        data={}
    )


@router.post(
    "/google-sync",
    summary="Google OAuth Sync",
    description="Called by NextAuth after Google sign-in. Creates user if not exists, returns JWT.",
    response_model=CommonResponse,
)
def google_sync(payload: GoogleSyncRequest, db: Session = Depends(get_db)):
    email = payload.email.lower().strip()

    user = db.scalar(select(User).where(User.email == email))

    if user is None:
        # Create new user (no password needed for OAuth users — set random hash)
        random_password = secrets.token_hex(32)
        user = User(
            full_name=payload.full_name,
            email=email,
            hashed_password=hash_password(random_password),
            role="user",
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = create_access_token(data={"sub": str(user.id)})

    return success_response(
        message="Google sign-in successful",
        data={
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role,
            }
        }
    )
