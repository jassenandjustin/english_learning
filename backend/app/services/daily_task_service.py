from datetime import date

from prisma import Prisma

from app.models import enums


def today_str() -> str:
    return date.today().isoformat()


def task_dict(task) -> dict:
    total = task.totalStars or 0
    earned = task.earnedStars or 0
    return {
        "id": task.id,
        "childId": task.childId,
        "date": task.date,
        "totalStars": total,
        "earnedStars": earned,
        "completionRate": round(earned / total * 100) if total else 0,
        "isCompleted": task.isCompleted,
        "items": [
            {
                "id": item.id,
                "type": item.type,
                "title": item.title,
                "description": item.description,
                "status": item.status,
                "stars": item.stars,
                "contentId": item.contentId,
                "contentType": item.contentType,
            }
            for item in task.items
        ],
    }


async def get_or_create_today_task(db: Prisma, child_id: str) -> dict:
    """获取今日任务；不存在则生成一份 10 分钟学习闭环（4 个任务项）"""
    child = await db.child.find_unique(where={"id": child_id}, include={"level": True})
    if child is None:
        raise LookupError("孩子不存在")

    today = today_str()
    task = await db.dailytask.find_first(
        where={"childId": child_id, "date": today},
        include={"items": True},
    )
    if task:
        return task_dict(task)

    # 按孩子等级挑选今日绘本/单词内容
    book = await db.book.find_first(
        where={"levelId": child.levelId},
        order={"id": "asc"},
    )
    words = await db.word.find_many(
        where={"levelId": child.levelId},
        order={"id": "asc"},
        take=5,
    )
    word_ids = ",".join(w.id for w in words) if words else None

    item_defs = [
        {
            "type": enums.TASK_ITEM_TYPE_WORD_LISTEN,
            "title": "听单词",
            "description": f"听 {min(len(words), 5) if words else 3} 个新单词",
            "stars": 3,
            "contentId": word_ids,
            "contentType": "word",
        },
        {
            "type": enums.TASK_ITEM_TYPE_BOOK_READ,
            "title": "看绘本",
            "description": "读一本小绘本",
            "stars": 3,
            "contentId": book.id if book else None,
            "contentType": "book",
        },
        {
            "type": enums.TASK_ITEM_TYPE_SPEAKING,
            "title": "跟读练习",
            "description": "跟读 3 次",
            "stars": 2,
        },
        {
            "type": enums.TASK_ITEM_TYPE_EXERCISE,
            "title": "拼读游戏",
            "description": "完成 1 个互动小练习",
            "stars": 2,
        },
    ]

    task = await db.dailytask.create(
        data={
            "childId": child_id,
            "date": today,
            "totalStars": sum(d["stars"] for d in item_defs),
            "items": {
                "create": [
                    {k: v for k, v in d.items() if v is not None}
                    for d in item_defs
                ]
            },
        },
        include={"items": True},
    )
    return task_dict(task)


async def complete_item(db: Prisma, task_id: str, item_id: str, duration_minutes: int = 0) -> dict:
    """完成任务项：更新任务状态、累计星星、更新学习记录"""
    task = await db.dailytask.find_unique(where={"id": task_id}, include={"items": True})
    if task is None:
        raise LookupError("任务不存在")

    item = next((i for i in task.items if i.id == item_id), None)
    if item is None:
        raise LookupError("任务项不存在")
    if item.status == enums.TASK_STATUS_COMPLETED:
        # 幂等：重复提交不重复加星
        return _completion_result(task)

    from datetime import datetime, timezone

    now = datetime.now(timezone.utc)
    await db.taskitem.update(
        where={"id": item_id},
        data={"status": enums.TASK_STATUS_COMPLETED, "completedAt": now},
    )

    new_earned = task.earnedStars + item.stars
    now_completed = all(
        i.status == enums.TASK_STATUS_COMPLETED or i.id == item_id
        for i in task.items
    )
    task = await db.dailytask.update(
        where={"id": task_id},
        data={"earnedStars": new_earned, "isCompleted": now_completed},
        include={"items": True},
    )

    # 孩子累计星星 + 学习记录（星星/时长）
    await db.child.update(
        where={"id": task.childId},
        data={"totalStars": {"increment": item.stars}},
    )
    await _upsert_learning_record(
        db, task.childId, task.date,
        stars_increment=item.stars,
        duration_increment=max(duration_minutes, 0),
    )

    return _completion_result(task)


async def _upsert_learning_record(
    db: Prisma, child_id: str, day: str, *, stars_increment: int, duration_increment: int
) -> None:
    record = await db.learningrecord.find_unique(
        where={"childId_date": {"childId": child_id, "date": day}},  # type: ignore[arg-type]
    )
    if record is None:
        await db.learningrecord.create(
            data={
                "childId": child_id,
                "date": day,
                "starsEarned": stars_increment,
                "durationMinutes": duration_increment,
            }
        )
    else:
        await db.learningrecord.update(
            where={"id": record.id},
            data={
                "starsEarned": {"increment": stars_increment},
                "durationMinutes": {"increment": duration_increment},
            },
        )


def _completion_result(task) -> dict:
    return {
        "earnedStars": task.earnedStars,
        "totalStars": task.totalStars,
        "itemStatus": enums.TASK_STATUS_COMPLETED,
        "taskCompleted": task.isCompleted,
    }
