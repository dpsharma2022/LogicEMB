from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.dependencies import get_admin_user
from app.core.permissions import require_permission
from app.db.session import get_db
from app.models.tutorial import Tutorial
from app.models.user import User
from app.schemas.tutorial import TutorialCreate, TutorialResponse, TutorialUpdate

router = APIRouter()


@router.get("/", response_model=list[TutorialResponse])
def list_published_tutorials(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    category: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Tutorial).filter(Tutorial.is_published.is_(True))
    if category:
        query = query.filter(Tutorial.category == category)
    return query.order_by(Tutorial.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/admin/all", response_model=list[TutorialResponse], dependencies=[Depends(require_permission("tutorials", "read"))])
def list_all_tutorials(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return db.query(Tutorial).order_by(Tutorial.updated_at.desc()).offset(skip).limit(limit).all()


@router.get("/by-slug/{slug}", response_model=TutorialResponse)
def get_published_tutorial(slug: str, db: Session = Depends(get_db)):
    tutorial = db.query(Tutorial).filter(
        Tutorial.slug == slug,
        Tutorial.is_published.is_(True),
    ).first()
    if not tutorial:
        raise HTTPException(status_code=404, detail="Tutorial not found")
    return tutorial


@router.post("/", response_model=TutorialResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_permission("tutorials", "edit"))])
def create_tutorial(
    data: TutorialCreate,
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    tutorial_data = data.model_dump()
    if tutorial_data.get("code_snippet"):
        tutorial_data["code_snippet"] = data.code_snippet.model_dump()
    tutorial = Tutorial(**tutorial_data)
    db.add(tutorial)
    try:
        db.commit()
        db.refresh(tutorial)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A tutorial with this slug already exists")
    return tutorial


@router.put("/{tutorial_id}", response_model=TutorialResponse, dependencies=[Depends(require_permission("tutorials", "edit"))])
def update_tutorial(
    tutorial_id: int,
    data: TutorialUpdate,
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    tutorial = db.get(Tutorial, tutorial_id)
    if not tutorial:
        raise HTTPException(status_code=404, detail="Tutorial not found")
    updates = data.model_dump(exclude_unset=True)
    if "code_snippet" in updates and data.code_snippet:
        updates["code_snippet"] = data.code_snippet.model_dump()
    for field, value in updates.items():
        setattr(tutorial, field, value)
    try:
        db.commit()
        db.refresh(tutorial)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A tutorial with this slug already exists")
    return tutorial


@router.delete("/{tutorial_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_permission("tutorials", "delete"))])
def delete_tutorial(
    tutorial_id: int,
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    tutorial = db.get(Tutorial, tutorial_id)
    if not tutorial:
        raise HTTPException(status_code=404, detail="Tutorial not found")
    db.delete(tutorial)
    db.commit()
    return None
