import hashlib
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.site_visitor import SiteVisitor

router = APIRouter(prefix="/visitors", tags=["Visitors"])


class VisitorRequest(BaseModel):
    visitor_id: str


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
    if db.scalar(select(SiteVisitor.id).where(SiteVisitor.visitor_key == visitor_key)) is None:
        db.add(SiteVisitor(visitor_key=visitor_key))
        try:
            db.commit()
        except IntegrityError:
            # Another tab or request registered the same browser at the same time.
            db.rollback()
    return {"count": visitor_count(db)}
