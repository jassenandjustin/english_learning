from pydantic import BaseModel


class BookPageOut(BaseModel):
    id: str
    pageNumber: int
    imageUrl: str
    text: str
    audioUrl: str
    translation: str


class BookOut(BaseModel):
    id: str
    title: str
    coverUrl: str
    level: int
    description: str
    totalPages: int
    unitNumber: int | None = None


class BookDetailOut(BookOut):
    pages: list[BookPageOut]


class WordOut(BaseModel):
    id: str
    word: str
    translation: str
    phonetic: str
    audioUrl: str
    imageUrl: str
    category: str
    level: int
    exampleSentence: str | None = None
    unitNumber: int | None = None
    isExtension: bool | None = None
    orderIndex: int | None = None
    exampleTranslation: str | None = None
    sentenceAudioUrl: str | None = None


class WordLearnedIn(BaseModel):
    childId: str
    wordId: str
    durationMinutes: int = 0
