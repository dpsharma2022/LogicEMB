from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_admin_user
from app.core.permissions import require_permission
from app.models.category import Category
from app.models.user import User
from app.schemas.category import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
)
from app.services import category_service

router = APIRouter()


@router.get("/admin/all", response_model=list[CategoryResponse], dependencies=[Depends(require_permission("topics", "read"))])
def list_admin_categories(
    _: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    return db.query(Category).order_by(Category.id).all()


# Public: Get all active categories
@router.get("/", response_model=list[CategoryResponse])
def list_categories(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db)
):
    return category_service.get_categories(
        db,
        skip=skip,
        limit=limit
    )


# Public: Get category by ID
@router.get("/{category_id}", response_model=CategoryResponse)
def get_category(
    category_id: int,
    db: Session = Depends(get_db)
):
    category = category_service.get_category_by_id(
        db,
        category_id
    )

    if not category or not category.is_active:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category


# Admin only: Create category
@router.post(
    "/",
    response_model=CategoryResponse,
    status_code=201,
    dependencies=[Depends(require_permission("topics", "edit"))],
)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user)
):
    return category_service.create_category(
        db,
        category_data
    )


# Admin only: Update category
@router.put(
    "/{category_id}",
    response_model=CategoryResponse,
    dependencies=[Depends(require_permission("topics", "edit"))],
)
def update_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user)
):
    category = category_service.get_category_by_id(
        db,
        category_id
    )

    if not category or not category.is_active:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category_service.update_category(
        db,
        category,
        category_data
    )


# Admin only: Soft delete category
@router.delete(
    "/{category_id}",
    response_model=CategoryResponse,
    dependencies=[Depends(require_permission("topics", "delete"))],
)
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_admin_user)
):
    category = category_service.get_category_by_id(
        db,
        category_id
    )

    if not category or not category.is_active:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    return category_service.delete_category(
        db,
        category
    )
