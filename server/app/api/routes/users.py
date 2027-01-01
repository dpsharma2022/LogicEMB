import threading
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.schemas.user import (
    UserCreate,
    UserResponse,
    OTPVerifyRequest,
    ResendOTPRequest,
    AdminAccountCreate,
    AdminAccountUpdate,
    AdminPasswordReset,
)
from app.schemas.common import CommonResponse, ErrorResponse
from app.core.response import success_response
from app.core.dependencies import (
    get_current_user,
    get_current_admin_user,
    get_super_admin_user,
)
from app.core.permissions import require_permission
from app.core.jwt import create_access_token
from app.core.security import hash_password
from app.db.session import get_db
from app.services.user_service import register_user, email_exists, create_verified_user
from app.services.otp_service import create_otp, verify_otp
from app.services.email_service import send_otp_email, send_welcome_email
from app.services.cloudinary_service import upload_image
from app.models.user import User


def send_email_in_background(fn, *args):
    """Fire-and-forget: run email function in a daemon thread."""
    t = threading.Thread(target=fn, args=args, daemon=True)
    t.start()

router = APIRouter(tags=["Users"])


@router.post(
    "/register",
    summary="Initiate Registration — Send OTP",
    description="Checks if email is available, then sends a 6-digit OTP to the email. Account is NOT created yet.",
    response_model=CommonResponse,
    responses={
        409: {"model": ErrorResponse, "description": "Email already registered"},
        422: {"model": ErrorResponse, "description": "Validation Error"},
    }
)
def initiate_register(user: UserCreate, db: Session = Depends(get_db)):
    # Check email not already taken
    if email_exists(db, user.email):
        raise HTTPException(status_code=409, detail="Email already registered")

    # Generate and store OTP
    otp_code = create_otp(db, user.email, purpose="signup")

    # Send OTP email in background — don't block the response
    send_email_in_background(send_otp_email, user.email, user.full_name, otp_code)

    return success_response(
        message="OTP sent to your email. Please verify to complete registration.",
        data={"email": user.email}
    )


@router.post(
    "/verify-otp",
    summary="Verify OTP and Create Account",
    description="Verifies the OTP, creates the user account, and sends a welcome email.",
    response_model=CommonResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid or expired OTP"},
        409: {"model": ErrorResponse, "description": "Email already registered"},
        422: {"model": ErrorResponse, "description": "Validation Error"},
    }
)
def verify_and_create_account(payload: OTPVerifyRequest, db: Session = Depends(get_db)):
    # Double-check email not taken
    if email_exists(db, payload.email):
        raise HTTPException(status_code=409, detail="Email already registered")

    # Verify OTP
    is_valid, reason = verify_otp(db, payload.email, payload.otp, purpose="signup")
    if not is_valid:
        raise HTTPException(status_code=400, detail=reason)

    # Create user
    new_user = create_verified_user(
        db,
        full_name=payload.full_name,
        email=payload.email,
        password=payload.password,
    )
    if new_user is None:
        raise HTTPException(status_code=409, detail="Email already registered")

    # Send welcome email in background — user gets instant response
    send_email_in_background(send_welcome_email, new_user.email, new_user.full_name)

    # Return token directly — no separate login call needed
    access_token = create_access_token(data={"sub": str(new_user.id)})

    return success_response(
        message="Account created successfully! Welcome to LogicEMB.",
        data={
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": new_user.id,
                "full_name": new_user.full_name,
                "email": new_user.email,
            }
        }
    )


@router.post(
    "/resend-otp",
    summary="Resend OTP",
    description="Resends a fresh OTP to the given email for signup or password reset.",
    response_model=CommonResponse,
    responses={
        422: {"model": ErrorResponse, "description": "Validation Error"},
    }
)
def resend_otp(payload: ResendOTPRequest, db: Session = Depends(get_db)):
    if payload.purpose == "signup" and email_exists(db, payload.email):
        raise HTTPException(status_code=409, detail="Email already registered")

    otp_code = create_otp(db, payload.email, purpose=payload.purpose)

    # For signup we need a name — use email prefix as placeholder
    name = payload.email.split("@")[0]
    send_email_in_background(send_otp_email, payload.email, name, otp_code)

    return success_response(
        message="New OTP sent successfully.",
        data={"email": payload.email}
    )


@router.post(
    "/validate",
    summary="Validate User Data",
    response_model=CommonResponse,
)
def validate_user(user: UserCreate):
    user_data = UserResponse(full_name=user.full_name, email=user.email)
    return success_response(
        message="User data validated successfully",
        data=user_data.model_dump()
    )


@router.get(
    "/profile",
    summary="Get Current User Profile",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
    }
)
def get_profile(current_user: User = Depends(get_current_user)):
    return success_response(
        message="Profile fetched successfully",
        data={
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "role": current_user.role,
            "permissions": current_user.permissions,
            "avatar_url": current_user.avatar_url,
        }
    )


ALLOWED_AVATAR_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_AVATAR_BYTES = 5 * 1024 * 1024


@router.put(
    "/profile/avatar",
    summary="Upload Profile Avatar",
    response_model=CommonResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid image file"},
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        413: {"model": ErrorResponse, "description": "Image too large"},
    },
)
async def upload_profile_avatar(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_AVATAR_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image type. Allowed types: image/jpeg, image/png, image/webp, image/gif",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(data) > MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 5 MB limit")

    url = upload_image(data, filename=file.filename, folder="logicemb/avatars")
    current_user.avatar_url = url
    db.commit()

    return success_response(
        message="Avatar updated successfully",
        data={"avatar_url": url},
    )


@router.get(
    "/admin/list",
    summary="Admin: List All Users",
    response_model=CommonResponse,
    dependencies=[Depends(require_permission("users", "read"))],
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Admin only"},
    }
)
def admin_list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    users = db.scalars(select(User).order_by(User.created_at.desc())).all()
    return success_response(
        message="Users fetched",
        data=[
            {
                "id": u.id,
                "full_name": u.full_name,
                "email": u.email,
                "role": u.role,
                "created_at": str(u.created_at),
            }
            for u in users
        ]
    )


def _serialize_admin(u: User) -> dict:
    return {
        "id": u.id,
        "full_name": u.full_name,
        "email": u.email,
        "role": u.role,
        "permissions": u.permissions,
        "created_at": str(u.created_at),
    }


@router.get(
    "/admin/admins",
    summary="Super Admin: List Admin Accounts",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Super admin only"},
    },
)
def list_admin_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin_user),
):
    admins = db.scalars(
        select(User).where(User.role == "admin").order_by(User.created_at.desc())
    ).all()
    return success_response(
        message="Admin accounts fetched",
        data=[_serialize_admin(a) for a in admins],
    )


@router.post(
    "/admin/admins",
    summary="Super Admin: Create Admin Account",
    status_code=201,
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Super admin only"},
        409: {"model": ErrorResponse, "description": "Email already registered"},
    },
)
def create_admin_account(
    payload: AdminAccountCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin_user),
):
    email = payload.email.lower().strip()
    if email_exists(db, email):
        raise HTTPException(status_code=409, detail="Email already registered")

    admin = User(
        full_name=payload.full_name.strip(),
        email=email,
        hashed_password=hash_password(payload.password),
        role="admin",
        permissions=payload.permissions,
    )
    db.add(admin)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Email already registered")
    db.refresh(admin)

    return success_response(
        message="Admin account created successfully",
        data=_serialize_admin(admin),
    )


@router.delete(
    "/admin/admins/{user_id}",
    summary="Super Admin: Delete Admin Account",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Super admin only"},
        404: {"model": ErrorResponse, "description": "Admin account not found"},
    },
)
def delete_admin_account(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin_user),
):
    admin = db.get(User, user_id)
    # Only plain admin accounts can be deleted — never the super admin, never members.
    if admin is None or admin.role != "admin":
        raise HTTPException(status_code=404, detail="Admin account not found")

    db.delete(admin)
    db.commit()

    return success_response(message="Admin account deleted successfully", data={})


@router.put(
    "/admin/admins/{user_id}",
    summary="Super Admin: Update Admin Account",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Super admin only"},
        404: {"model": ErrorResponse, "description": "Admin account not found"},
    },
)
def update_admin_account(
    user_id: int,
    payload: AdminAccountUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin_user),
):
    admin = db.get(User, user_id)
    # Only plain admin accounts can be updated — never the super admin, never members.
    if admin is None or admin.role != "admin":
        raise HTTPException(status_code=404, detail="Admin account not found")

    if payload.full_name is not None:
        admin.full_name = payload.full_name.strip()
    if "permissions" in payload.model_fields_set:
        admin.permissions = payload.permissions

    db.commit()
    db.refresh(admin)

    return success_response(
        message="Admin account updated successfully",
        data=_serialize_admin(admin),
    )


@router.put(
    "/admin/admins/{user_id}/password",
    summary="Super Admin: Reset Admin Password",
    response_model=CommonResponse,
    responses={
        401: {"model": ErrorResponse, "description": "Unauthorized"},
        403: {"model": ErrorResponse, "description": "Super admin only"},
        404: {"model": ErrorResponse, "description": "Admin account not found"},
    },
)
def update_admin_password(
    user_id: int,
    payload: AdminPasswordReset,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_super_admin_user),
):
    admin = db.get(User, user_id)
    if admin is None or admin.role != "admin":
        raise HTTPException(status_code=404, detail="Admin account not found")

    admin.hashed_password = hash_password(payload.password)
    db.commit()

    return success_response(message="Admin password updated successfully", data={})
