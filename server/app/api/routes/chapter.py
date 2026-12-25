from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.course import Course, Chapter
from app.schemas.chapter import ChapterCreate, ChapterUpdate, ChapterResponse
from app.services import chapter_service

router = APIRouter()


def check_course_permission(course_id: int, db: Session, current_user: User):
    course = db.get(Course, course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    if course.instructor_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    return course


@router.get("/courses/{course_id}/chapters/", response_model=list[ChapterResponse])
def list_chapters(
    course_id: int,
    db: Session = Depends(get_db)
):
    course = db.get(Course, course_id)
    if course is None or not course.is_published:
        raise HTTPException(status_code=404, detail="Course not found")
    return (
        db.query(Chapter)
        .filter(Chapter.course_id == course_id, Chapter.is_published.is_(True))
        .order_by(Chapter.order)
        .all()
    )


@router.get("/chapters/{chapter_id}", response_model=ChapterResponse)
def get_chapter(
    chapter_id: int,
    db: Session = Depends(get_db)
):
    return chapter_service.get_chapter(db, chapter_id)


@router.post("/courses/{course_id}/chapters/", response_model=ChapterResponse, status_code=201)
def create_chapter(
    course_id: int,
    chapter_data: ChapterCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_course_permission(course_id, db, current_user)

    return chapter_service.create_chapter(
        db,
        course_id,
        chapter_data
    )


@router.put("/chapters/{chapter_id}", response_model=ChapterResponse)
def update_chapter(
    chapter_id: int,
    chapter_data: ChapterUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    chapter = chapter_service.get_chapter(db, chapter_id)

    check_course_permission(chapter.course_id, db, current_user)

    return chapter_service.update_chapter(
        db,
        chapter_id,
        chapter_data
    )


@router.delete("/chapters/{chapter_id}")
def delete_chapter(
    chapter_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    chapter = chapter_service.get_chapter(db, chapter_id)

    check_course_permission(chapter.course_id, db, current_user)

    chapter_service.delete_chapter(db, chapter_id)

    return {
        "success": True,
        "message": "Chapter deleted successfully",
        "data": None
    }
