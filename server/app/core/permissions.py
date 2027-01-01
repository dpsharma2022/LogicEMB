from fastapi import Depends, HTTPException

from app.core.dependencies import get_admin_user
from app.models.user import User

FEATURES: tuple[str, ...] = (
    "dashboard",
    "courses",
    "tutorials",
    "topics",
    "projects",
    "careers",
    "users",
    "visitors",
    "community",
    "analytics",
    "settings",
    "admins",
)

ACTIONS: tuple[str, ...] = ("read", "edit", "delete")


def has_permission(user: User, feature: str, action: str) -> bool:
    """Return whether ``user`` may perform ``action`` on ``feature``.

    Super admins always pass. A missing or empty permission map means the admin
    keeps full access (permissions are opt-out). Only an explicit entry with a
    falsy flag denies access.
    """
    if user.role == "super_admin":
        return True

    permissions = user.permissions
    if not permissions:
        return True

    if feature not in permissions:
        return True

    return bool(permissions[feature].get(action))


def require_permission(feature: str, action: str):
    """Build a FastAPI dependency that enforces a feature/action permission."""

    def dependency(current_user: User = Depends(get_admin_user)) -> User:
        if not has_permission(current_user, feature, action):
            raise HTTPException(
                status_code=403,
                detail=f"Permission denied for {feature}:{action}",
            )
        return current_user

    return dependency
