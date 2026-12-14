
from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryUpdate


def get_categories(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Category)
        .filter(Category.is_active.is_(True))
        .order_by(Category.id)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_category_by_id(db: Session, category_id: int):
    return db.query(Category).filter(Category.id == category_id).first()


def get_category_by_slug(db: Session, slug: str):
    return db.query(Category).filter(Category.slug == slug).first()


def validate_parent(db: Session, parent_id: int | None, category_id: int | None = None):
    if parent_id is None:
        return

    if category_id is not None and parent_id == category_id:
        raise HTTPException(status_code=400, detail="Category cannot be its own parent")

    parent = db.query(Category).filter(
        Category.id == parent_id,
        Category.is_active.is_(True),
    ).first()

    if not parent:
        raise HTTPException(status_code=404, detail="Parent category not found")

    # Prevent circular parent-child relationships.
    current = parent
    visited = set()

    while current:
        if category_id is not None and current.id == category_id:
            raise HTTPException(status_code=400, detail="Circular category hierarchy is not allowed")

        if current.id in visited:
            raise HTTPException(status_code=400, detail="Existing circular category hierarchy detected")

        visited.add(current.id)
        current = current.parent


def create_category(db: Session, category_data: CategoryCreate):
    if get_category_by_slug(db, category_data.slug):
        raise HTTPException(status_code=409, detail="Category slug already exists")

    validate_parent(db, category_data.parent_id)

    category = Category(**category_data.model_dump())

    try:
        db.add(category)
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Category could not be created due to duplicate data")


def update_category(db: Session, category: Category, category_data: CategoryUpdate):
    update_data = category_data.model_dump(exclude_unset=True)

    if "slug" in update_data and update_data["slug"] != category.slug:
        existing = get_category_by_slug(db, update_data["slug"])
        if existing:
            raise HTTPException(status_code=409, detail="Category slug already exists")

    if "parent_id" in update_data:
        validate_parent(db, update_data["parent_id"], category.id)

    for field, value in update_data.items():
        setattr(category, field, value)

    try:
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Category update failed due to conflicting data")


def delete_category(db: Session, category: Category):
    active_children = (
        db.query(Category)
        .filter(
            Category.parent_id == category.id,
            Category.is_active.is_(True),
        )
        .first()
    )

    if active_children:
        raise HTTPException(
            status_code=409,
            detail="Deactivate or move child categories before deleting this category",
        )

    category.is_active = False

    db.commit()
    db.refresh(category)
    return category
