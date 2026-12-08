from pydantic import BaseModel, Field

from app.schemas.learning import WordOut


class QuestionOut(BaseModel):
    id: str
    type: str
    question: str
    audioUrl: str | None = None
    options: list[str] | None = None
    # TODO: 正式版应由后端判分，不向客户端下发正确答案
    correctAnswer: str | None = None
    imageUrl: str | None = None
    targetWord: WordOut | None = None


class AssessmentStartIn(BaseModel):
    childId: str


class AssessmentStartOut(BaseModel):
    childId: str
    questions: list[QuestionOut]


class AnswerIn(BaseModel):
    questionId: str
    answer: str


class AssessmentSubmitIn(BaseModel):
    childId: str
    answers: list[AnswerIn] = Field(min_length=1)


class AssessmentResultOut(BaseModel):
    childId: str
    score: int
    level: int
    totalQuestions: int
    correctAnswers: int
    feedback: str
