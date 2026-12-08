from pydantic import BaseModel


class TaskItemOut(BaseModel):
    id: str
    type: str
    title: str
    description: str
    status: str
    stars: int
    contentId: str | None = None
    contentType: str | None = None


class DailyTaskOut(BaseModel):
    id: str
    childId: str
    date: str
    totalStars: int
    earnedStars: int
    completionRate: int
    isCompleted: bool
    items: list[TaskItemOut]


class TaskCompleteIn(BaseModel):
    # childId 可从当前登录家长 + taskId 推导，这里接受冗余字段方便前端调用
    childId: str | None = None
    taskId: str
    itemId: str
    durationMinutes: int = 0


class TaskCompleteOut(BaseModel):
    earnedStars: int
    totalStars: int
    itemStatus: str
    taskCompleted: bool
