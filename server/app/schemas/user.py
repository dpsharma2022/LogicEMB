
from typing import Annotated

from pydantic import AfterValidator, BaseModel, EmailStr, Field

from app.core.permissions import ACTIONS, FEATURES


def _validate_permission_map(value: dict[str, dict[str, bool]]) -> dict[str, dict[str, bool]]:
    for feature, actions in value.items():
        if feature not in FEATURES:
            raise ValueError(f"Unknown feature: {feature}")
        if not isinstance(actions, dict):
            raise ValueError(f"Permissions for '{feature}' must be an object")
        for action in actions:
            if action not in ACTIONS:
                raise ValueError(f"Unknown action: {action}")
    return value


AdminPermissions = Annotated[
    dict[str, dict[str, bool]],
    AfterValidator(_validate_permission_map),
]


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
    permissions: AdminPermissions | None = None


class AdminAccountUpdate(BaseModel):
    """Payload used by a super admin to update an existing admin account."""
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    permissions: AdminPermissions | None = None


class AdminPasswordReset(BaseModel):
    """Payload used by a super admin to reset an admin account password."""
    password: str = Field(min_length=8, max_length=128)


class GoogleSyncRequest(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=100)
    google_id: str = Field(min_length=1, max_length=255)
