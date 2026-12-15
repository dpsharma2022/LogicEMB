import threading
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.auth import LoginRequest, ForgotPasswordRequest, ResetPasswordRequest
from app.schemas.common import CommonResponse, ErrorResponse
from app.core.response import success_response
from app.core.jwt import create_access_token
from app.core.security import hash_password
from app.services.auth_service import authenticate_user
from app.services.otp_service import create_otp, verify_otp
from app.services.email_service import send_otp_email, send_password_reset_email
from app.models.user import User


def _bg(fn, *args):
    threading.Thread(target=fn, args=args, daemon=True).start()

router = APIRouter(tags=["Authentication"])


@router.post(
    "/login",
    summary="User Login",
    description="Authenticates user credentials and returns a JWT access token.",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Invalid email or password"},
        422: {"model": ErrorResponse, "description": "Validation Error"},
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
            }
        }
    )


@router.post(
    "/forgot-password",
    summary="Request Password Reset OTP",
    description="Sends a 6-digit OTP to the user's email for password reset. Always returns success to prevent email enumeration.",
    response_model=CommonResponse,
)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))

    # Always return success — don't reveal whether email exists
    if user is None:
        return success_response(
            message="If this email is registered, you'll receive an OTP shortly.",
            data={"email": payload.email}
        )

    otp_code = create_otp(db, payload.email, purpose="password_reset")
    _bg(send_otp_email, payload.email, user.full_name, otp_code)

    return success_response(
        message="OTP sent to your email. Please check your inbox.",
        data={"email": payload.email}
    )


@router.post(
    "/reset-password",
    summary="Reset Password with OTP",
    description="Verifies the OTP and updates the user's password.",
    response_model=CommonResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid or expired OTP"},
        404: {"model": ErrorResponse, "description": "User not found"},
    }
)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    # Verify OTP
    is_valid, reason = verify_otp(db, payload.email, payload.otp, purpose="password_reset")
    if not is_valid:
        raise HTTPException(status_code=400, detail=reason)

    # Find user
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    # Update password
    user.hashed_password = hash_password(payload.new_password)
    db.commit()

    return success_response(
        message="Password reset successfully. You can now login with your new password.",
        data={}
    )
