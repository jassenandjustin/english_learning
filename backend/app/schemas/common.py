from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """统一响应包装（可选使用）"""
    success: bool = True
    data: T
    message: str | None = None


class MessageOut(BaseModel):
    message: str
