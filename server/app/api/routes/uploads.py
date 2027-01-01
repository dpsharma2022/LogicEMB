from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.dependencies import get_admin_user
from app.core.response import success_response
from app.db.session import get_db
from app.models.uploaded_image import UploadedImage
from app.models.user import User
from app.services.cloudinary_service import upload_image

router = APIRouter()

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


@router.post("/image")
async def upload_image_endpoint(
    file: UploadFile = File(...),
    current_user: User = Depends(get_admin_user),
):
    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image type. Allowed types: image/jpeg, image/png, image/webp, image/gif",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds the 5 MB limit")

    secure_url = upload_image(data, filename=file.filename)

    return success_response(
        message="Image uploaded successfully",
        data={"url": secure_url},
    )


@router.get("/image/{image_id}")
def get_image(image_id: int, db: Session = Depends(get_db)):
    image = db.get(UploadedImage, image_id)
    if image is None:
        raise HTTPException(status_code=404, detail="Image not found")

    return Response(
        content=image.data,
        media_type=image.content_type,
        headers={"Cache-Control": "public, max-age=31536000, immutable"},
    )
