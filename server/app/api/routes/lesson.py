from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.course import Chapter, Course
from app.schemas.lesson import LessonCreate, LessonUpdate, LessonResponse
from app.services import lesson_service

router = APIRouter()


def check_chapter_permission(chapter_id: int, db: Session, current_user: User):
    chapter = db.get(Chapter, chapter_id)

    if chapter is None:
        raise HTTPException(status_code=404, detail="Chapter not found")

    if chapter.course.instructor_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    return chapter


@router.get("/chapters/{chapter_id}/lessons/", response_model=list[LessonResponse])
def list_lessons(
    chapter_id: int,
    db: Session = Depends(get_db)
):
    chapter = db.get(Chapter, chapter_id)
    if chapter is None:
        raise HTTPException(status_code=404, detail="Chapter not found")
    course = db.get(Course, chapter.course_id)
    if course is None or not course.is_published or not chapter.is_published:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return (
        db.query(Lesson)
        .filter(Lesson.chapter_id == chapter_id, Lesson.is_published.is_(True))
        .order_by(Lesson.order)
        .all()
    )


@router.get("/lessons/{lesson_id}", response_model=LessonResponse)
def get_lesson(
    lesson_id: int,
    db: Session = Depends(get_db)
):
    return lesson_service.get_lesson(db, lesson_id)


@router.post("/chapters/{chapter_id}/lessons/", response_model=LessonResponse, status_code=201)
def create_lesson(
    chapter_id: int,
    lesson_data: LessonCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_chapter_permission(chapter_id, db, current_user)

    return lesson_service.create_lesson(
        db,
        chapter_id,
        lesson_data
    )


@router.put("/lessons/{lesson_id}", response_model=LessonResponse)
def update_lesson(
    lesson_id: int,
    lesson_data: LessonUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    lesson = lesson_service.get_lesson(db, lesson_id)

    check_chapter_permission(lesson.chapter_id, db, current_user)

    return lesson_service.update_lesson(
        db,
        lesson_id,
        lesson_data
    )


@router.delete("/lessons/{lesson_id}")
def delete_lesson(
    lesson_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    lesson = lesson_service.get_lesson(db, lesson_id)

    check_chapter_permission(lesson.chapter_id, db, current_user)

    lesson_service.delete_lesson(db, lesson_id)

    return {
        "success": True,
        "message": "Lesson deleted successfully",
        "data": None
    }
