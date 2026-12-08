from pydantic import BaseModel, Field

from app.schemas.learning import WordOut


class WeeklyProgressItem(BaseModel):
    date: str
    durationMinutes: int
    starsEarned: int


class ParentReportOut(BaseModel):
    childId: str
    childName: str
    date: str
    todayDurationMinutes: int
    todayWordsLearned: list[WordOut]
    todaySpeakingCount: int
    todayStarsEarned: int
    reviewWords: list[WordOut]
    weeklyProgress: list[WeeklyProgressItem]


class ParentSettingOut(BaseModel):
    id: str
    parentId: str
    childId: str
    dailyLimitMinutes: int
    reminderEnabled: bool
    reminderTime: str


class ParentSettingUpdateIn(BaseModel):
    childId: str
    dailyLimitMinutes: int | None = Field(default=None, ge=5, le=60)
    reminderEnabled: bool | None = None
    reminderTime: str | None = Field(default=None, pattern=r"^\d{2}:\d{2}$")
