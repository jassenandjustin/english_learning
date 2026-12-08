from datetime import datetime, timedelta, timezone

from prisma import Prisma

from app.services.daily_task_service import today_str


def word_dict(w) -> dict:
    return {
        "id": w.id,
        "word": w.word,
        "translation": w.translation,
        "phonetic": w.phonetic,
        "audioUrl": w.audioUrl,
        "imageUrl": w.imageUrl,
        "category": w.category,
        "level": w.levelId,
        "exampleSentence": w.exampleText,
        "unitNumber": w.unitNumber,
        "isExtension": w.isExtension,
        "orderIndex": w.orderIndex,
        "exampleTranslation": w.exampleTranslation,
        "sentenceAudioUrl": w.sentenceAudioUrl,
    }


def book_dict(b, total_pages: int) -> dict:
    return {
        "id": b.id,
        "title": b.title,
        "coverUrl": b.coverUrl,
        "level": b.levelId,
        "description": b.description,
        "totalPages": total_pages,
        "unitNumber": b.unitNumber,
    }


def book_detail_dict(b) -> dict:
    pages = sorted(b.pages, key=lambda p: p.pageNumber)
    return {
        **book_dict(b, len(pages)),
        "pages": [
            {
                "id": p.id,
                "pageNumber": p.pageNumber,
                "imageUrl": p.imageUrl,
                "text": p.text,
                "audioUrl": p.audioUrl,
                "translation": p.translation,
            }
            for p in pages
        ],
    }


async def list_words(
    db: Prisma,
    level: int | None = None,
    category: str | None = None,
    unit: int | None = None,
    extended: bool | None = None,
) -> list[dict]:
    where = {}
    if level:
        where["levelId"] = level
    if category:
        where["category"] = category
    if unit:
        where["unitNumber"] = unit
        if extended is not None:
            where["isExtension"] = extended
    order = {"levelId": "asc"}
    if unit:
        order = {"orderIndex": "asc"}
    words = await db.word.find_many(where=where, order=order)  # type: ignore[arg-type]
    return [word_dict(w) for w in words]


async def list_books(db: Prisma, level: int | None = None, unit: int | None = None) -> list[dict]:
    where = {}
    if level:
        where["levelId"] = level
    if unit:
        where["unitNumber"] = unit
    books = await db.book.find_many(where=where, include={"pages": True}, order={"levelId": "asc"})  # type: ignore[arg-type]
    return [book_dict(b, len(b.pages)) for b in books]


async def get_book(db: Prisma, book_id: str) -> dict | None:
    book = await db.book.find_unique(where={"id": book_id}, include={"pages": True})
    return book_detail_dict(book) if book else None


async def record_word_learned(db: Prisma, child_id: str, word_id: str, duration_minutes: int = 0) -> dict:
    """记录孩子学过的单词：写入当日学习记录，并把错误/生疏词加入复习词表。

    TODO: 第一阶段 wordsLearned 为计数（不精确跟踪单个单词掌握状态）；
    后续可以引入 child_word_progress 表精确跟踪每个单词的学习状态。
    """
    word = await db.word.find_unique(where={"id": word_id})
    if word is None:
        raise LookupError("单词不存在")

    day = today_str()
    record = await db.learningrecord.find_unique(
        where={"childId_date": {"childId": child_id, "date": day}},  # type: ignore[arg-type]
    )
    if record is None:
        await db.learningrecord.create(
            data={
                "childId": child_id,
                "date": day,
                "wordsLearned": 1,
                "durationMinutes": max(duration_minutes, 0),
            }
        )
    else:
        await db.learningrecord.update(
            where={"id": record.id},
            data={
                "wordsLearned": {"increment": 1},
                "durationMinutes": {"increment": max(duration_minutes, 0)},
            },
        )

    # 首次学到的单词进入复习词表（3 天后到期复习）
    existing = await db.reviewword.find_unique(
        where={"childId_wordId": {"childId": child_id, "wordId": word_id}},  # type: ignore[arg-type]
    )
    if existing is None:
        await db.reviewword.create(
            data={
                "childId": child_id,
                "wordId": word_id,
                "dueDate": datetime.now(timezone.utc) + timedelta(days=3),
            }
        )

    return {"wordId": word_id, "recorded": True}
