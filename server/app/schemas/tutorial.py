from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, computed_field


TutorialCategory = Literal[
    "PCB Design", "Embedded C", "Python", "Electronics", "Microcontrollers", "JavaScript",
    "C", "C++", "C#", "Java", "SQL",
]
TutorialDifficulty = Literal["Beginner", "Intermediate", "Advanced"]


class CodeSnippet(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    language: str = Field(min_length=1, max_length=80)
    code: str = Field(min_length=1, max_length=100_000)


class TutorialFields(BaseModel):
    title: str = Field(min_length=3, max_length=255)
    slug: str = Field(min_length=3, max_length=280, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    category: TutorialCategory
    category_color: str = Field(min_length=1, max_length=160)
    read_time: str = Field(min_length=1, max_length=40)
    author: str = Field(min_length=1, max_length=160)
    difficulty: TutorialDifficulty
    image: str = Field(min_length=1, max_length=2048)
    excerpt: str = Field(min_length=1, max_length=5000)
    content: str = Field(min_length=20, max_length=100_000)
    tags: list[str] = Field(default_factory=list, max_length=50)
    key_takeaways: list[str] = Field(default_factory=list, max_length=50)
    code_snippet: CodeSnippet | None = None
    is_published: bool = False


class TutorialCreate(TutorialFields):
    pass


class TutorialUpdate(BaseModel):
    title: str = Field(default=None, min_length=3, max_length=255)
    slug: str = Field(default=None, min_length=3, max_length=280, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    category: TutorialCategory = None
    category_color: str = Field(default=None, min_length=1, max_length=160)
    read_time: str = Field(default=None, min_length=1, max_length=40)
    author: str = Field(default=None, min_length=1, max_length=160)
    difficulty: TutorialDifficulty = None
    image: str = Field(default=None, min_length=1, max_length=2048)
    excerpt: str = Field(default=None, min_length=1, max_length=5000)
    content: str = Field(default=None, min_length=20, max_length=100_000)
    tags: list[str] = Field(default=None, max_length=50)
    key_takeaways: list[str] = Field(default=None, max_length=50)
    code_snippet: CodeSnippet | None = None
    is_published: bool = None


class TutorialResponse(TutorialFields):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @computed_field
    @property
    def date(self) -> str:
        return self.created_at.strftime("%b %Y")
