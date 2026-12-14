from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=5000)


class CommentResponse(BaseModel):
    id: int
    article_id: int
    user_id: int
    content: str
    is_approved: bool
    created_at: datetime | None
    model_config = ConfigDict(from_attributes=True)


class FeedbackCreate(BaseModel):
    subject: str = Field(min_length=3, max_length=500)
    message: str = Field(min_length=5, max_length=10000)


class FeedbackUpdate(BaseModel):
    is_resolved: bool


class FeedbackResponse(BaseModel):
    id: int
    user_id: int
    subject: str
    message: str
    is_resolved: bool
    created_at: datetime | None
    updated_at: datetime | None
    model_config = ConfigDict(from_attributes=True)


class ResourceCreate(BaseModel):
    title: str = Field(min_length=2, max_length=255)
    description: str | None = None
    file_url: str = Field(min_length=1, max_length=2000)
    resource_type: str = Field(default="document", max_length=50)


class ResourceUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=255)
    description: str | None = None
    file_url: str | None = Field(default=None, min_length=1, max_length=2000)
    resource_type: str | None = Field(default=None, max_length=50)


class ResourceResponse(BaseModel):
    id: int
    lesson_id: int
    title: str
    description: str | None
    file_url: str
    resource_type: str
    created_at: datetime | None
    model_config = ConfigDict(from_attributes=True)


class EnrollmentResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    status: str
    enrolled_at: datetime | None
    model_config = ConfigDict(from_attributes=True)


class LessonProgressUpdate(BaseModel):
    is_completed: bool


class LessonProgressResponse(BaseModel):
    id: int
    user_id: int
    lesson_id: int
    is_completed: bool
    completed_at: datetime | None
    last_accessed_at: datetime | None
    model_config = ConfigDict(from_attributes=True)


class CourseReviewCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    review: str | None = Field(default=None, max_length=5000)


class CourseReviewUpdate(BaseModel):
    rating: int | None = Field(default=None, ge=1, le=5)
    review: str | None = Field(default=None, max_length=5000)


class CourseReviewResponse(BaseModel):
    id: int
    user_id: int
    course_id: int
    rating: int
    review: str | None
    created_at: datetime | None
    model_config = ConfigDict(from_attributes=True)
