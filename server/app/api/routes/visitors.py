import hashlib
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.site_visitor import SiteVisitor
from app.core.dependencies import get_admin_user
from app.core.permissions import require_permission

router = APIRouter(prefix="/visitors", tags=["Visitors"])


class VisitorRequest(BaseModel):
    visitor_id: str
    landing_page: str | None = None
    referrer: str | None = None
    browser: str | None = None
    language: str | None = None
    timezone: str | None = None
    screen_size: str | None = None


def visitor_count(db: Session) -> int:
    return db.scalar(select(func.count()).select_from(SiteVisitor)) or 0


@router.get("/count")
def get_visitor_count(db: Session = Depends(get_db)):
    return {"count": visitor_count(db)}


@router.post("/count")
def register_visitor(payload: VisitorRequest, db: Session = Depends(get_db)):
    try:
        normalized_id = str(UUID(payload.visitor_id))
    except (ValueError, TypeError, AttributeError):
        raise HTTPException(status_code=422, detail="A valid visitor ID is required")

    visitor_key = hashlib.sha256(normalized_id.encode("utf-8")).hexdigest()
    visitor = db.scalar(select(SiteVisitor).where(SiteVisitor.visitor_key == visitor_key))
    if visitor is None:
        visitor = SiteVisitor(visitor_key=visitor_key)
        db.add(visitor)
    for field in ("landing_page", "referrer", "browser", "language", "timezone", "screen_size"):
        value = getattr(payload, field)
        if value:
            setattr(visitor, field, value[:500])
    try:
        db.commit()
    except IntegrityError:
        # Another tab or request registered the same browser at the same time.
        db.rollback()
    return {"count": visitor_count(db)}


@router.get("/admin", dependencies=[Depends(get_admin_user), Depends(require_permission("visitors", "read"))])
def list_visitors(db: Session = Depends(get_db)):
    visitors = db.scalars(
        select(SiteVisitor).order_by(SiteVisitor.first_seen_at.desc()).limit(500)
    ).all()
    # Serialize explicitly — raw ORM instances are not JSON-encodable and would
    # otherwise turn this endpoint into an opaque 500 ("Failed to fetch").
    return [
        {
            "id": v.id,
            "first_seen_at": v.first_seen_at.isoformat() if v.first_seen_at else None,
            "landing_page": v.landing_page,
            "referrer": v.referrer,
            "browser": v.browser,
            "language": v.language,
            "timezone": v.timezone,
            "screen_size": v.screen_size,
        }
        for v in visitors
    ]
