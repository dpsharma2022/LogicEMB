from sqlalchemy.orm import Session, selectinload
from fastapi import HTTPException

from app.models.quiz import Quiz, Question, QuestionOption
from app.schemas.question import QuestionCreate, QuestionUpdate


def get_questions(db: Session, quiz_id: int):
    quiz = db.get(Quiz, quiz_id)

    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    return (
        db.query(Question)
        .options(selectinload(Question.options))
        .filter(Question.quiz_id == quiz_id)
        .order_by(Question.order)
        .all()
    )


def get_question(db: Session, question_id: int):
    question = (
        db.query(Question)
        .options(selectinload(Question.options))
        .filter(Question.id == question_id)
        .first()
    )

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    return question


def create_question(db: Session, quiz_id: int, data: QuestionCreate):
    quiz = db.get(Quiz, quiz_id)

    if quiz is None:
        raise HTTPException(status_code=404, detail="Quiz not found")

    question = Question(
        quiz_id=quiz_id,
        question_text=data.question_text,
        question_type=data.question_type,
        marks=data.marks,
        order=data.order,
        options=[
            QuestionOption(
                option_text=option.option_text,
                is_correct=option.is_correct,
                order=option.order
            )
            for option in data.options
        ]
    )

    db.add(question)
    db.commit()

    return get_question(db, question.id)


def update_question(db: Session, question_id: int, data: QuestionUpdate):
    question = get_question(db, question_id)

    update_data = data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(question, key, value)

    db.commit()

    return get_question(db, question_id)


def delete_question(db: Session, question_id: int):
    question = get_question(db, question_id)

    db.delete(question)
    db.commit()

    return True