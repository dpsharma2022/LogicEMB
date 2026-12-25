from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.course import Chapter, Lesson
from app.schemas.lesson import LessonCreate, LessonUpdate


def get_lessons(db: Session, chapter_id: int):
    chapter = db.get(Chapter, chapter_id)

    if chapter is None:
        raise HTTPException(status_code=404, detail="Chapter not found")

    return (
        db.query(Lesson)
        .filter(Lesson.chapter_id == chapter_id)
        .order_by(Lesson.order)
        .all()
    )


def get_lesson(db: Session, lesson_id: int):
    lesson = db.get(Lesson, lesson_id)

    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")

    return lesson


def create_lesson(db: Session, chapter_id: int, data: LessonCreate):
    chapter = db.get(Chapter, chapter_id)

    if chapter is None:
        raise HTTPException(status_code=404, detail="Chapter not found")

    lesson = Lesson(
        chapter_id=chapter_id,
        title=data.title,
        content=data.content,
        video_url=data.video_url,
        duration_minutes=data.duration_minutes,
        order=data.order,
        is_free_preview=data.is_free_preview,
        is_published=data.is_published,
    )

    db.add(lesson)
    db.commit()
    db.refresh(lesson)

    return lesson


def update_lesson(db: Session, lesson_id: int, data: LessonUpdate):
    lesson = get_lesson(db, lesson_id)

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(lesson, key, value)

    db.commit()
    db.refresh(lesson)

    return lesson


def delete_lesson(db: Session, lesson_id: int):
    lesson = get_lesson(db, lesson_id)

    db.delete(lesson)
    db.commit()

    return True
