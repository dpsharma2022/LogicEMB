from fastapi import HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.course import Course
from app.models.category import Category
from app.schemas.course import CourseCreate, CourseUpdate


def get_courses(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(Course)
        .filter(Course.is_published.is_(True))
        .order_by(Course.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_course_by_id(db: Session, course_id: int):
    return db.query(Course).filter(Course.id == course_id).first()


def get_course_by_slug(db: Session, slug: str):
    return db.query(Course).filter(Course.slug == slug).first()


def validate_category(db: Session, category_id: int | None):
    if category_id is None:
        return

    category = (
        db.query(Category)
        .filter(
            Category.id == category_id,
            Category.is_active.is_(True)
        )
        .first()
    )

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )


def create_course(
    db: Session,
    course_data: CourseCreate,
    instructor_id: int
):
    if get_course_by_slug(db, course_data.slug):
        raise HTTPException(
            status_code=409,
            detail="Course slug already exists"
        )

    validate_category(db, course_data.category_id)

    course = Course(
        **course_data.model_dump(),
        instructor_id=instructor_id
    )

    try:
        db.add(course)
        db.commit()
        db.refresh(course)
        return course

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Course could not be created"
        )


def update_course(
    db: Session,
    course: Course,
    course_data: CourseUpdate
):
    update_data = course_data.model_dump(exclude_unset=True)

    if "slug" in update_data and update_data["slug"] != course.slug:
        existing = get_course_by_slug(db, update_data["slug"])

        if existing:
            raise HTTPException(
                status_code=409,
                detail="Course slug already exists"
            )

    if "category_id" in update_data:
        validate_category(db, update_data["category_id"])

    for field, value in update_data.items():
        setattr(course, field, value)

    try:
        db.commit()
        db.refresh(course)
        return course

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Course update failed"
        )


def delete_course(db: Session, course: Course):
    try:
        db.delete(course)
        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Course could not be deleted"
        )
