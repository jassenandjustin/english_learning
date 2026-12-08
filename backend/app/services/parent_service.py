from datetime import date, timedelta

from prisma import Prisma

from app.services.daily_task_service import today_str
from app.services.learning_service import word_dict


async def get_report(db: Prisma, parent_id: str, child_id: str, day: str | None = None) -> dict:
    child = await db.child.find_unique(
        where={"id": child_id},
        include={"level": True},
    )
    if child is None or child.parentId != parent_id:
        raise LookupError("孩子不存在或不属于当前家长")

    day = day or today_str()
    day_dt = date.fromisoformat(day)

    record = await db.learningrecord.find_unique(
        where={"childId_date": {"childId": child_id, "date": day}},  # type: ignore[arg-type]
    )

    # 今日任务中「听单词」环节的单词，即今日接触的新单词
    today_task = await db.dailytask.find_first(
        where={"childId": child_id, "date": day},
        include={"items": True},
    )
    word_item = next(
        (i for i in today_task.items if i.type == "word_listen" and i.contentId) if today_task else None,
        None,
    )
    word_ids = [w for w in (word_item.contentId.split(",") if word_item else []) if w]
    today_words = await db.word.find_many(where={"id": {"in": word_ids}}) if word_ids else []

    # 需要复习的单词：到期日已到
    from datetime import datetime, timezone
    now_utc = datetime.now(timezone.utc)
    review_words = await db.reviewword.find_many(
        where={"childId": child_id, "dueDate": {"lte": now_utc}},
        include={"word": True},
        take=10,
    )

    # 近 7 天学习进度
    week_start = day_dt - timedelta(days=6)
    week_dates = [(week_start + timedelta(days=i)).isoformat() for i in range(7)]
    records = await db.learningrecord.find_many(
        where={"childId": child_id, "date": {"in": week_dates}},
    )
    record_map = {r.date: r for r in records}
    weekly = [
        {
            "date": d,
            "durationMinutes": record_map[d].durationMinutes if d in record_map else 0,
            "starsEarned": record_map[d].starsEarned if d in record_map else 0,
        }
        for d in week_dates
    ]

    return {
        "childId": child_id,
        "childName": child.name,
        "date": day,
        "todayDurationMinutes": record.durationMinutes if record else 0,
        # 第一阶段取今日任务里的单词；后续应跟踪单词级掌握状态
        "todayWordsLearned": [word_dict(w) for w in today_words],
        "todaySpeakingCount": record.speakingCount if record else 0,
        "todayStarsEarned": record.starsEarned if record else 0,
        "reviewWords": [word_dict(rw.word) for rw in review_words],
        "weeklyProgress": weekly,
    }


async def get_setting(db: Prisma, parent_id: str, child_id: str) -> dict:
    setting = await db.parentsetting.find_unique(
        where={"parentId_childId": {"parentId": parent_id, "childId": child_id}},  # type: ignore[arg-type]
    )
    if setting is None:
        setting = await db.parentsetting.create(
            data={"parentId": parent_id, "childId": child_id}
        )
    return _setting_dict(setting)


async def update_setting(db: Prisma, parent_id: str, child_id: str, data: dict) -> dict:
    setting = await db.parentsetting.upsert(
        where={"parentId_childId": {"parentId": parent_id, "childId": child_id}},  # type: ignore[arg-type]
        data={
            "create": {"parentId": parent_id, "childId": child_id, **data},
            "update": data,
        },
    )
    return _setting_dict(setting)


def _setting_dict(s) -> dict:
    return {
        "id": s.id,
        "parentId": s.parentId,
        "childId": s.childId,
        "dailyLimitMinutes": s.dailyLimitMinutes,
        "reminderEnabled": s.reminderEnabled,
        "reminderTime": s.reminderTime,
    }
