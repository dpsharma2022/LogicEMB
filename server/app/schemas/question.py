from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


# QUESTION OPTION SCHEMAS

class QuestionOptionCreate(BaseModel):
    option_text: str = Field(min_length=1)
    is_correct: bool = False
    order: int = Field(default=1, ge=1)


class QuestionOptionResponse(BaseModel):
    id: int
    question_id: int
    option_text: str
    is_correct: bool
    order: int

    model_config = ConfigDict(from_attributes=True)


# QUESTION SCHEMAS

class QuestionCreate(BaseModel):
    question_text: str = Field(min_length=3)
    question_type: str = Field(default="mcq", max_length=50)
    marks: float = Field(default=1.0, gt=0)
    order: int = Field(default=1, ge=1)
    options: list[QuestionOptionCreate] = Field(default_factory=list)


class QuestionUpdate(BaseModel):
    question_text: str | None = Field(default=None, min_length=3)
    question_type: str | None = Field(default=None, max_length=50)
    marks: float | None = Field(default=None, gt=0)
    order: int | None = Field(default=None, ge=1)


class QuestionResponse(BaseModel):
    id: int
    quiz_id: int
    question_text: str
    question_type: str
    marks: float
    order: int
    created_at: datetime
    options: list[QuestionOptionResponse] = []

    model_config = ConfigDict(from_attributes=True)