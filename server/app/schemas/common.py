
from pydantic import BaseModel, ConfigDict
from typing import Any, Optional


class CommonResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None


class ErrorResponse(BaseModel):
    success: bool = False
    message: str
    data: Optional[Any] = None
