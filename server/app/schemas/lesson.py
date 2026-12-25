from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class LessonCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    content: str | None = None
    video_url: str | None = Field(default=None, max_length=500)
    duration_minutes: int = Field(default=0, ge=0)
    order: int = Field(default=1, ge=1)
    is_free_preview: bool = False
    is_published: bool = False


class LessonUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    content: str | None = None
    video_url: str | None = Field(default=None, max_length=500)
    duration_minutes: int | None = Field(default=None, ge=0)
    order: int | None = Field(default=None, ge=1)
    is_free_preview: bool | None = None
    is_published: bool | None = None


class LessonResponse(BaseModel):
    id: int
    chapter_id: int
    title: str
    content: str | None
    video_url: str | None
    duration_minutes: int
    order: int
    is_free_preview: bool
    is_published: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
