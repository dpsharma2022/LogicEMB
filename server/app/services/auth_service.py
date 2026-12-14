from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import LoginRequest
from app.core.security import verify_password


def authenticate_user(db: Session, login_data: LoginRequest):
    user = db.scalar(
        select(User).where(User.email == login_data.email)
    )

    if user is None:
        return None

    password_valid = verify_password(
        login_data.password,
        user.hashed_password
    )

    if not password_valid:
        return None

    return user