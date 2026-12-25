from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.course import Course, Chapter
from app.schemas.chapter import ChapterCreate, ChapterUpdate


def get_chapters(db: Session, course_id: int):
    course = db.get(Course, course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    return (
        db.query(Chapter)
        .filter(Chapter.course_id == course_id)
        .order_by(Chapter.order)
        .all()
    )


def get_chapter(db: Session, chapter_id: int):
    chapter = db.get(Chapter, chapter_id)

    if chapter is None:
        raise HTTPException(status_code=404, detail="Chapter not found")

    return chapter


def create_chapter(db: Session, course_id: int, data: ChapterCreate):
    course = db.get(Course, course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    chapter = Chapter(
        course_id=course_id,
        title=data.title,
        description=data.description,
        order=data.order,
        is_published=data.is_published,
    )

    db.add(chapter)
    db.commit()
    db.refresh(chapter)

    return chapter


def update_chapter(db: Session, chapter_id: int, data: ChapterUpdate):
    chapter = get_chapter(db, chapter_id)

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(chapter, key, value)

    db.commit()
    db.refresh(chapter)

    return chapter


def delete_chapter(db: Session, chapter_id: int):
    chapter = get_chapter(db, chapter_id)

    db.delete(chapter)
    db.commit()

    return True
