from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.course import Course
from app.models.quiz import Quiz
from app.schemas.quiz import QuizCreate, QuizUpdate, QuizResponse
from app.schemas.question import (
    QuestionCreate,
    QuestionUpdate,
    QuestionResponse,
)
from app.services import quiz_service, question_service

router = APIRouter()


def check_course_permission(course_id: int, db: Session, current_user: User):
    course = db.get(Course, course_id)

    if course is None:
        raise HTTPException(status_code=404, detail="Course not found")

    if course.instructor_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    return course


def check_quiz_permission(quiz_id: int, db: Session, current_user: User):
    quiz = db.get(Quiz, quiz_id)

    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    check_course_permission(quiz.course_id, db, current_user)
    return quiz


# QUIZ APIs

@router.get("/courses/{course_id}/quizzes/", response_model=list[QuizResponse])
def list_quizzes(course_id: int, db: Session = Depends(get_db)):
    return quiz_service.get_quizzes(db, course_id)


@router.get("/quizzes/{quiz_id}", response_model=QuizResponse)
def get_quiz(quiz_id: int, db: Session = Depends(get_db)):
    return quiz_service.get_quiz(db, quiz_id)


@router.post("/courses/{course_id}/quizzes/", response_model=QuizResponse, status_code=201)
def create_quiz(
    course_id: int,
    quiz_data: QuizCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if quiz_data.course_id != course_id:
        raise HTTPException(status_code=400, detail="Course ID mismatch")

    check_course_permission(course_id, db, current_user)
    return quiz_service.create_quiz(db, quiz_data)


@router.put("/quizzes/{quiz_id}", response_model=QuizResponse)
def update_quiz(
    quiz_id: int,
    quiz_data: QuizUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_quiz_permission(quiz_id, db, current_user)
    return quiz_service.update_quiz(db, quiz_id, quiz_data)


@router.delete("/quizzes/{quiz_id}")
def delete_quiz(
    quiz_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    check_quiz_permission(quiz_id, db, current_user)
    quiz_service.delete_quiz(db, quiz_id)

    return {
        "success": True,
        "message": "Quiz deleted successfully",
        "data": None,
    }


# QUESTION APIs

@router.get("/quizzes/{quiz_id}/questions/", response_model=list[QuestionResponse])
def list_questions(quiz_id: int, db: Session = Depends(get_db)):
    return question_service.get_questions(db, quiz_id)


@router.get("/questions/{question_id}", response_model=QuestionResponse)
def get_question(question_id: int, db: Session = Depends(get_db)):
    return question_service.get_question(db, question_id)


@router.post("/quizzes/{quiz_id}/questions/", response_model=QuestionResponse, status_code=201)
def create_question(
    quiz_id: int,
    question_data: QuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    quiz = check_quiz_permission(quiz_id, db, current_user)
    return question_service.create_question(db, quiz.id, question_data)


@router.put("/questions/{question_id}", response_model=QuestionResponse)
def update_question(
    question_id: int,
    question_data: QuestionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = question_service.get_question(db, question_id)
    check_quiz_permission(question.quiz_id, db, current_user)

    return question_service.update_question(db, question_id, question_data)


@router.delete("/questions/{question_id}")
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = question_service.get_question(db, question_id)
    check_quiz_permission(question.quiz_id, db, current_user)

    question_service.delete_question(db, question_id)

    return {
        "success": True,
        "message": "Question deleted successfully",
        "data": None,
    }