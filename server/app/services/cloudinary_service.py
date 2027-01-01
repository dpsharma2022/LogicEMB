"""Cloudinary-backed image storage.

Credentials are read from settings (env vars) and never leave the server.
"""

import cloudinary
import cloudinary.uploader
from fastapi import HTTPException

from app.core.config import settings


def is_configured() -> bool:
    """Return True when Cloudinary credentials are present."""
    return settings.cloudinary_configured


def upload_image(data: bytes, *, filename: str | None = None, folder: str | None = None) -> str:
    """Upload image bytes to Cloudinary and return the secure (https) URL."""
    if not settings.cloudinary_configured:
        raise HTTPException(status_code=503, detail="Image storage is not configured.")

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

    try:
        result = cloudinary.uploader.upload(
            data,
            folder=folder or settings.CLOUDINARY_FOLDER,
            resource_type="image",
        )
    except Exception:
        raise HTTPException(status_code=502, detail="Image upload failed.")

    return result["secure_url"]
