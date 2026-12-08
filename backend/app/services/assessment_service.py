import random

from prisma import Prisma

from app.core.cache import cache_get, cache_set
from app.models import enums


async def build_questions(db: Prisma, child_id: str) -> list[dict]:
    """生成分级测试题目：字母识别 + 单词听力选择 + 简单跟读。

    题目由词库动态生成并写入 Redis 缓存（5 分钟），
    提交时按缓存中的题目判分。
    TODO: 正式版判分应在服务端进行，不下发 correctAnswer
    """
    cache_key = f"assessment:{child_id}"
    cached = await cache_get(cache_key)
    if cached:
        return cached

    words = await db.word.find_many(
        where={"levelId": 1},
        order={"word": "asc"},
        take=30,
    )
    if len(words) < 4:
        # 词库未初始化时的兜底题目
        words = _fallback_words()

    questions: list[dict] = []

    # 1-2. 字母识别（从单词首字母出题）
    letters = random.sample({w.word[0].upper() for w in words if w.word}, 2) if words else ["A", "B"]
    for i, letter in enumerate(letters):
        options = _make_options(letter, _letter_pool())
        questions.append({
            "id": f"letter-{i + 1}",
            "type": enums.QUESTION_TYPE_LETTER,
            "question": "这是哪个字母？",
            "audioUrl": None,
            "options": options,
            "correctAnswer": letter,
            "imageUrl": None,
        })

    # 3-4. 单词听力选择
    listen_words = random.sample(words, min(2, len(words)))
    for i, w in enumerate(listen_words):
        distractors = [x.word for x in words if x.id != w.id][:3]
        options = _make_options(w.word, distractors)
        questions.append({
            "id": f"listen-{i + 1}",
            "type": enums.QUESTION_TYPE_LISTENING,
            "question": "听声音，选出正确的单词",
            "audioUrl": w.audioUrl or f"mock://{w.word.lower()}",
            "options": options,
            "correctAnswer": w.word,
            "imageUrl": None,
        })

    # 5. 跟读（仅记录，不判分）
    speak_word = random.choice(words)
    questions.append({
        "id": "speak-1",
        "type": enums.QUESTION_TYPE_SPEAKING,
        "question": "试着读出这个单词",
        "audioUrl": speak_word.audioUrl or f"mock://{speak_word.word.lower()}",
        "options": None,
        "correctAnswer": speak_word.word,
        "imageUrl": None,
    })

    await cache_set(cache_key, questions, ttl_seconds=300)
    return questions


async def grade_and_save(db: Prisma, child_id: str, answers: list[dict]) -> dict:
    """按缓存的题目判分，写入分级结果并更新孩子等级"""
    questions = await cache_get(f"assessment:{child_id}") or []

    total = max(len(answers), 1)
    correct = 0
    for a in answers:
        q = next((q for q in questions if q["id"] == a["questionId"]), None)
        if q and q.get("correctAnswer") and a["answer"] == q["correctAnswer"]:
            correct += 1

    score = round(correct / total * 100)
    level = 3 if score >= 70 else (2 if score >= 40 else 1)

    await db.assessmentresult.create(
        data={
            "childId": child_id,
            "score": score,
            "totalQuestions": len(answers),
            "correctAnswers": correct,
            "assignedLevel": level,
        }
    )
    await db.child.update(where={"id": child_id}, data={"levelId": level})

    feedback = {
        3: "太厉害了！你已经掌握了很多单词！",
        2: "学得不错，继续加油！",
        1: "我们一起来打好基础吧！",
    }[level]

    return {
        "childId": child_id,
        "score": score,
        "level": level,
        "totalQuestions": len(answers),
        "correctAnswers": correct,
        "feedback": feedback,
    }


def _letter_pool() -> list[str]:
    return list("ABCDEFGH")


def _fallback_words() -> list[dict]:
    return [
        {"id": "fw1", "word": "Cat", "translation": "猫", "audioUrl": "mock://cat"},
        {"id": "fw2", "word": "Dog", "translation": "狗", "audioUrl": "mock://dog"},
        {"id": "fw3", "word": "Pig", "translation": "猪", "audioUrl": "mock://pig"},
        {"id": "fw4", "word": "Apple", "translation": "苹果", "audioUrl": "mock://apple"},
    ]


def _make_options(correct: str, distractor_pool: list[str]) -> list[str]:
    distractors = [d for d in distractor_pool if d != correct][:3]
    options = distractors + [correct]
    random.shuffle(options)
    return options
