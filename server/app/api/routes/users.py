from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.schemas.user import UserCreate, UserResponse
from app.schemas.common import CommonResponse, ErrorResponse
from app.core.response import success_response
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.services.user_service import register_user
from app.models.user import User

router = APIRouter(tags=["Users"])


@router.post(
    "/validate",
    summary="Validate User Data",
    description="Validates user registration data including full name, email, and password.",
    response_description="User data validated successfully.",
    response_model=CommonResponse,
    responses={
        422: {
            "model": ErrorResponse,
            "description": "Validation Error"
        }
    }
)
def validate_user(user: UserCreate):
    user_data = UserResponse(
        full_name=user.full_name,
        email=user.email
    )

    return success_response(
        message="User data validated successfully",
        data=user_data.model_dump()
    )


@router.post(
    "/register",
    summary="Register New User",
    description="Creates a new user account and securely hashes the password.",
    response_model=CommonResponse,
    responses={
        409: {
            "model": ErrorResponse,
            "description": "Email already registered"
        },
        422: {
            "model": ErrorResponse,
            "description": "Validation Error"
        }
    }
)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    registered_user = register_user(db, user)

    if registered_user is None:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    user_data = UserResponse(
        full_name=registered_user.full_name,
        email=registered_user.email
    )

    return success_response(
        message="User registered successfully",
        data=user_data.model_dump()
    )


@router.get(
    "/profile",
    summary="Get Current User Profile",
    description="Returns the profile of the authenticated user.",
    response_model=CommonResponse,
    responses={
        401: {
            "model": ErrorResponse,
            "description": "Unauthorized - Invalid or missing token"
        }
    }
)
def get_profile(
    current_user: User = Depends(get_current_user)
):
    return success_response(
        message="Profile fetched successfully",
        data={
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email
        }
    )