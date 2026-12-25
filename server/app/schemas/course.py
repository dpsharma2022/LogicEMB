from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class CourseCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    slug: str = Field(min_length=3, max_length=280)
    description: str | None = None
    thumbnail_url: str | None = Field(default=None, max_length=500)
    category_id: int | None = None
    price: float = Field(default=0.0, ge=0)


class CourseUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    slug: str | None = Field(default=None, min_length=3, max_length=280)
    description: str | None = None
    thumbnail_url: str | None = Field(default=None, max_length=500)
    category_id: int | None = None
    price: float | None = Field(default=None, ge=0)
    is_published: bool | None = None


class CourseResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str | None
    thumbnail_url: str | None
    instructor_id: int
    category_id: int | None
    price: float
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CurriculumLesson(BaseModel):
    id: int | None = None
    title: str = Field(min_length=3, max_length=255)
    content: str | None = None
    video_url: str | None = Field(default=None, max_length=500)
    duration_minutes: int = Field(default=0, ge=0)
    order: int = Field(default=1, ge=1)
    is_free_preview: bool = False
    is_published: bool = False


class CurriculumChapter(BaseModel):
    id: int | None = None
    title: str = Field(min_length=3, max_length=255)
    description: str | None = None
    order: int = Field(default=1, ge=1)
    is_published: bool = False
    lessons: list[CurriculumLesson] = Field(default_factory=list, max_length=200)


class CourseCurriculumUpdate(BaseModel):
    chapters: list[CurriculumChapter] = Field(default_factory=list, max_length=100)
