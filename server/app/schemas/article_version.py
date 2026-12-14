from datetime import datetime

from pydantic import BaseModel, ConfigDict


class ArticleVersionResponse(BaseModel):
    id: int
    article_id: int
    version_number: int
    content: str
    edited_by: int | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)