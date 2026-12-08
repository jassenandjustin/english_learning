from pydantic import BaseModel, Field


class ChildCreateIn(BaseModel):
    name: str = Field(min_length=1, max_length=20)
    age: int = Field(ge=3, le=12)
    avatar: str = Field(default="🐱", max_length=10)


class ChildUpdateIn(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=20)
    age: int | None = Field(default=None, ge=3, le=12)
    avatar: str | None = Field(default=None, max_length=10)


class ChildOut(BaseModel):
    id: str
    name: str
    age: int
    avatar: str
    level: int
    levelName: str
    totalStars: int
    parentId: str
    createdAt: str
