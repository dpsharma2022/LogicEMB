from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class ChapterCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    description: str | None = None
    order: int = Field(default=1, ge=1)
    is_published: bool = False


class ChapterUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=255)
    description: str | None = None
    order: int | None = Field(default=None, ge=1)
    is_published: bool | None = None


class ChapterResponse(BaseModel):
    id: int
    course_id: int
    title: str
    description: str | None
    order: int
    is_published: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
