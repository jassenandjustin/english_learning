from datetime import datetime

from prisma import Prisma

LEVEL_NAMES = {1: "启蒙星", 2: "成长星", 3: "超人星"}


def child_dict(child, level_name: str = "") -> dict:
    return {
        "id": child.id,
        "name": child.name,
        "age": child.age,
        "avatar": child.avatar,
        "level": child.levelId,
        "levelName": level_name or LEVEL_NAMES.get(child.levelId, ""),
        "totalStars": child.totalStars,
        "parentId": child.parentId,
        "createdAt": child.createdAt.isoformat() if isinstance(child.createdAt, datetime) else str(child.createdAt),
    }


async def list_children(db: Prisma, parent_id: str) -> list[dict]:
    children = await db.child.find_many(
        where={"parentId": parent_id},
        include={"level": True},
        order={"createdAt": "asc"},
    )
    return [child_dict(c, c.level.name if c.level else "") for c in children]


async def create_child(db: Prisma, parent_id: str, name: str, age: int, avatar: str) -> dict:
    # 按年龄推荐初始等级，等做完分级测试后覆盖
    init_level = 1 if age <= 4 else 2
    level = await db.level.find_unique(where={"levelId": init_level})
    child = await db.child.create(
        data={
            "parentId": parent_id,
            "name": name,
            "age": age,
            "avatar": avatar,
            "levelId": init_level,
        },
        include={"level": True},
    )
    return child_dict(child, level.name if level else "")


async def verify_child_ownership(db: Prisma, parent_id: str, child_id: str) -> bool:
    child = await db.child.find_unique(where={"id": child_id})
    return child is not None and child.parentId == parent_id
