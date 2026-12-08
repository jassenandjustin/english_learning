from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.child import ChildCreateIn, ChildOut, ChildUpdateIn
from app.services.child_service import create_child, list_children, verify_child_ownership

router = APIRouter(prefix="/children", tags=["children"])


@router.get("", response_model=list[ChildOut])
async def list_children_endpoint(user_id: UserIdDep, db: DbDep):
    return await list_children(db, user_id)


@router.post("", response_model=ChildOut, status_code=status.HTTP_201_CREATED)
async def create_child_endpoint(payload: ChildCreateIn, user_id: UserIdDep, db: DbDep):
    return await create_child(db, user_id, payload.name, payload.age, payload.avatar)


@router.put("/{child_id}", response_model=ChildOut)
async def update_child_endpoint(
    child_id: str,
    payload: ChildUpdateIn,
    user_id: UserIdDep,
    db: DbDep,
):
    owns = await verify_child_ownership(db, user_id, child_id)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")

    data = {k: v for k, v in payload.model_dump().items() if v is not None}
    child = await db.child.update(where={"id": child_id}, data=data, include={"level": True})
    return ChildOut(
        id=child.id,
        name=child.name,
        age=child.age,
        avatar=child.avatar,
        level=child.levelId,
        levelName=child.level.name if child.level else "",
        totalStars=child.totalStars,
        parentId=child.parentId,
        createdAt=child.createdAt.isoformat(),
    )
