
from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserResponse(BaseModel):
    full_name: str
    email: EmailStr


class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=8, max_length=128)


class ResendOTPRequest(BaseModel):
    email: EmailStr
    purpose: str = Field(default="signup")


class AdminAccountCreate(BaseModel):
    """Payload used by a super admin to create a new admin account."""
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class GoogleSyncRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=100)
    google_id: str = Field(min_length=1, max_length=255)
