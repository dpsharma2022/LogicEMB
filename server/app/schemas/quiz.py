from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


# QUIZ SCHEMAS

class QuizCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: str | None = None
    course_id: int = Field(gt=0)
    chapter_id: int | None = Field(default=None, gt=0)
    total_marks: float = Field(default=0.0, ge=0)
    passing_marks: float = Field(default=0.0, ge=0)
    time_limit_minutes: int | None = Field(default=None, gt=0)


class QuizUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    description: str | None = None
    chapter_id: int | None = Field(default=None, gt=0)
    total_marks: float | None = Field(default=None, ge=0)
    passing_marks: float | None = Field(default=None, ge=0)
    time_limit_minutes: int | None = Field(default=None, gt=0)
    is_published: bool | None = None


class QuizResponse(BaseModel):
    id: int
    title: str
    description: str | None
    course_id: int
    chapter_id: int | None
    total_marks: float
    passing_marks: float
    time_limit_minutes: int | None
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)