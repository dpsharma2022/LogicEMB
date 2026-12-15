from datetime import datetime, timezone

from sqlalchemy import Integer, String, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class OTPVerification(Base):
    """
    Stores OTPs for:
    - signup email verification  (purpose = 'signup')
    - password reset              (purpose = 'password_reset')
    """
    __tablename__ = "otp_verifications"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)

    email: Mapped[str] = mapped_column(String(255), nullable=False, index=True)

    otp: Mapped[str] = mapped_column(String(6), nullable=False)

    purpose: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="signup"
    )

    is_used: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )
