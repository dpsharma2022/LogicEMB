from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.auth import LoginRequest
from app.schemas.common import CommonResponse, ErrorResponse
from app.core.response import success_response
from app.core.jwt import create_access_token
from app.services.auth_service import authenticate_user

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
def login_user(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = authenticate_user(db, login_data)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        data={"sub": str(user.id)}
    )

    return success_response(
        message="Login successful",
        data={
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email
            }
        }
    )