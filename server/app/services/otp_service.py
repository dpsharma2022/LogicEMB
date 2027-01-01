import random
import string
from datetime import datetime, timezone, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.otp import OTPVerification


OTP_EXPIRY_MINUTES = 10


def generate_otp() -> str:
    """Generate a 6-digit numeric OTP."""
    return ''.join(random.choices(string.digits, k=6))


def create_otp(db: Session, email: str, purpose: str = "signup") -> str:
    """
    Invalidate any existing unused OTPs for this email+purpose,
    then create and return a fresh OTP.
    """
    # Invalidate previous OTPs for same email+purpose
    existing = db.scalars(
        select(OTPVerification).where(
            OTPVerification.email == email.lower(),
            OTPVerification.purpose == purpose,
            OTPVerification.is_used == False,
        )
    ).all()
    for otp_record in existing:
        otp_record.is_used = True
    db.flush()

    otp_code = generate_otp()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)

    new_otp = OTPVerification(
        email=email.lower(),
        otp=otp_code,
        purpose=purpose,
        is_used=False,
        expires_at=expires_at,
    )
    db.add(new_otp)
    db.commit()
    return otp_code


def verify_otp(db: Session, email: str, otp_code: str, purpose: str = "signup") -> tuple[bool, str]:
    """
    Returns (True, "ok") on success.
    Returns (False, reason) on failure.
    """
    record = db.scalar(
        select(OTPVerification).where(
            OTPVerification.email == email.lower(),
            OTPVerification.otp == otp_code,
            OTPVerification.purpose == purpose,
            OTPVerification.is_used == False,
        )
    )

    if record is None:
        return False, "Invalid OTP. Please check and try again."

    now = datetime.now(timezone.utc)
    expires_at = record.expires_at
    # Some drivers return naive datetimes; treat those as UTC so the comparison
    # never raises "can't compare offset-naive and offset-aware datetimes".
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if now > expires_at:
        record.is_used = True
        db.commit()
        return False, "OTP has expired. Please request a new one."

    # Mark as used
    record.is_used = True
    db.commit()
    return True, "ok"
