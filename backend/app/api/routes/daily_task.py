from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.daily_task import DailyTaskOut, TaskCompleteIn, TaskCompleteOut
from app.services.child_service import verify_child_ownership
from app.services.daily_task_service import complete_item, get_or_create_today_task

router = APIRouter(prefix="/daily-task", tags=["daily-task"])


@router.get("", response_model=DailyTaskOut)
async def get_daily_task(child_id: str, user_id: UserIdDep, db: DbDep):
    owns = await verify_child_ownership(db, user_id, child_id)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    return await get_or_create_today_task(db, child_id)


@router.post("/complete", response_model=TaskCompleteOut)
async def complete_task_item(payload: TaskCompleteIn, user_id: UserIdDep, db: DbDep):
    owns = await verify_child_ownership(db, user_id, payload.childId or "")
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    try:
        result = await complete_item(db, payload.taskId, payload.itemId, payload.durationMinutes)
    except LookupError as e:
        raise HTTPException(status.HTTP_404_NOT_FOUND, str(e))
    return TaskCompleteOut(**result)
