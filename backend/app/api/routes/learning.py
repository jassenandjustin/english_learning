from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.learning import BookDetailOut, BookOut, WordLearnedIn, WordOut
from app.services.child_service import verify_child_ownership
from app.services.learning_service import (
    get_book,
    list_books,
    list_words,
    record_word_learned,
)

router = APIRouter(tags=["learning"])


@router.get("/words", response_model=list[WordOut])
async def list_words_endpoint(
    level: int | None = None,
    category: str | None = None,
    unit: int | None = None,
    extended: bool | None = None,
    db: DbDep = None,  # type: ignore[assignment]
):
    return await list_words(db, level, category, unit, extended)


@router.get("/books", response_model=list[BookOut])
async def list_books_endpoint(
    level: int | None = None,
    unit: int | None = None,
    db: DbDep = None,  # type: ignore[assignment]
):
    return await list_books(db, level, unit)


@router.get("/books/{book_id}", response_model=BookDetailOut)
async def get_book_endpoint(book_id: str, db: DbDep):
    book = await get_book(db, book_id)
    if not book:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "绘本不存在")
    return BookDetailOut(**book)


@router.post("/learning/word-learned")
async def record_word_learned_endpoint(payload: WordLearnedIn, user_id: UserIdDep, db: DbDep):
    owns = await verify_child_ownership(db, user_id, payload.childId)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    try:
        return await record_word_learned(db, payload.childId, payload.wordId, payload.durationMinutes)
    except LookupError as e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(e))
