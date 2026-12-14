from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.quiz import Quiz
from app.models.course import Course, Chapter
from app.schemas.quiz import QuizCreate, QuizUpdate


def get_quizzes(db: Session, course_id: int):
    course = db.get(Course, course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    return (
        db.query(Quiz)
        .filter(Quiz.course_id == course_id)
        .order_by(Quiz.id)
        .all()
    )


def get_quiz(db: Session, quiz_id: int):
    quiz = db.get(Quiz, quiz_id)

    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    return quiz


def create_quiz(db: Session, data: QuizCreate):
    course = db.get(Course, data.course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    if data.chapter_id is not None:
        chapter = db.get(Chapter, data.chapter_id)

        if chapter is None or chapter.course_id != data.course_id:
            raise HTTPException(
                status_code=404,
                detail="Chapter not found in this course"
            )

    if data.passing_marks > data.total_marks:
        raise HTTPException(
            status_code=400,
            detail="Passing marks cannot exceed total marks"
        )

    quiz = Quiz(**data.model_dump())

    db.add(quiz)
    db.commit()
    db.refresh(quiz)

    return quiz


def update_quiz(db: Session, quiz_id: int, data: QuizUpdate):
    quiz = get_quiz(db, quiz_id)

    update_data = data.model_dump(exclude_unset=True)

    chapter_id = update_data.get("chapter_id", quiz.chapter_id)

    if chapter_id is not None:
        chapter = db.get(Chapter, chapter_id)

        if chapter is None or chapter.course_id != quiz.course_id:
            raise HTTPException(
                status_code=404,
                detail="Chapter not found in this course"
            )

    total_marks = update_data.get("total_marks", quiz.total_marks)
    passing_marks = update_data.get("passing_marks", quiz.passing_marks)

    if passing_marks > total_marks:
        raise HTTPException(
            status_code=400,
            detail="Passing marks cannot exceed total marks"
        )

    for key, value in update_data.items():
        setattr(quiz, key, value)

    db.commit()
    db.refresh(quiz)

    return quiz


def delete_quiz(db: Session, quiz_id: int):
    quiz = get_quiz(db, quiz_id)

    db.delete(quiz)
    db.commit()

    return True