from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import hash_password


def register_user(db: Session, user_data: UserCreate):
    existing_user = db.scalar(
        select(User).where(User.email == user_data.email)
    )

    if existing_user:
        return None

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
    )

    db.add(new_user)

    try:
        db.commit()
        db.refresh(new_user)
        return new_user

    except IntegrityError:
        db.rollback()
        return None

    except Exception:
        db.rollback()
        raise


def email_exists(db: Session, email: str) -> bool:
    """Check if an email is already registered."""
    return db.scalar(select(User).where(User.email == email.lower())) is not None


def create_verified_user(db: Session, full_name: str, email: str, password: str):
    """Create user after OTP verification."""
    existing = db.scalar(select(User).where(User.email == email.lower()))
    if existing:
        return None

    new_user = User(
        full_name=full_name,
        email=email.lower(),
        hashed_password=hash_password(password),
    )
    db.add(new_user)
    try:
        db.commit()
        db.refresh(new_user)
        return new_user
    except IntegrityError:
        db.rollback()
        return None
    except Exception:
        db.rollback()
        raise
