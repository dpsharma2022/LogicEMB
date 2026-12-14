from datetime import datetime

from pydantic import BaseModel, Field


class ArticleCreate(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    slug: str = Field(min_length=3, max_length=280)
    content: str = Field(min_length=1)
    summary: str | None = None
    category_id: int | None = None


class ArticleUpdate(BaseModel):
    title: str = Field(default=None, min_length=3, max_length=255)
    slug: str = Field(default=None, min_length=3, max_length=280)
    content: str = Field(default=None, min_length=1)
    summary: str | None = None
    category_id: int | None = None
    is_published: bool = None


class ArticleResponse(BaseModel):
    id: int
    title: str
    slug: str
    content: str
    summary: str | None
    category_id: int | None
    author_id: int
    is_published: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}