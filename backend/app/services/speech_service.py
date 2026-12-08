import random

from prisma import Prisma

from app.models import enums
from app.services.daily_task_service import today_str


def mock_score(audio_size: int, target_word: str) -> dict:
    """生成 Mock 评分。

    评分与音频大小/目标词弱相关（仅为了演示时分数不完全随机）：
    - 有音频数据时分数略高
    - TODO: 接入真实 ASR/发音评分服务后替换此实现
    """
    base = 70 if audio_size <= 0 else 75
    score = min(99, base + random.randint(0, 24))

    if score >= 90:
        level, feedback = enums.SPEECH_LEVEL_EXCELLENT, "读得很棒！发音非常清楚！"
    elif score >= 75:
        level, feedback = enums.SPEECH_LEVEL_GOOD, "读得很好，再练习几次会更好！"
    else:
        level, feedback = enums.SPEECH_LEVEL_TRY_AGAIN, "再试一次，你可以的！"

    return {
        "score": score,
        "feedback": feedback,
        "level": level,
        # 预留能力字段：接入真实语音服务后置为 true
        "supportAsr": False,
        "supportTts": False,
        "supportPronunciationScore": False,
    }


async def save_speech_record(db: Prisma, child_id: str, target_word: str, audio_size: int) -> dict:
    """记录跟读次数并返回 mock 评分结果"""
    score = mock_score(audio_size, target_word)

    day = today_str()
    record = await db.learningrecord.find_unique(
        where={"childId_date": {"childId": child_id, "date": day}},  # type: ignore[arg-type]
    )
    if record is None:
        await db.learningrecord.create(
            data={"childId": child_id, "date": day, "speakingCount": 1}
        )
        today_count = 1
    else:
        updated = await db.learningrecord.update(
            where={"id": record.id},
            data={"speakingCount": {"increment": 1}},
        )
        today_count = updated.speakingCount

    return {"score": score, "todaySpeakingCount": today_count}
