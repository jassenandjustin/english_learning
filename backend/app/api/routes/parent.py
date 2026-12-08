from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.parent import (
    ParentReportOut,
    ParentSettingOut,
    ParentSettingUpdateIn,
)
from app.services.child_service import verify_child_ownership
from app.services.parent_service import get_report, get_setting, update_setting

router = APIRouter(prefix="/parent", tags=["parent"])


@router.get("/report", response_model=ParentReportOut)
async def get_report_endpoint(
    child_id: str,
    date: str | None = None,
    user_id: UserIdDep = None,  # type: ignore[assignment]
    db: DbDep = None,  # type: ignore[assignment]
):
    owns = await verify_child_ownership(db, user_id, child_id)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权查看该孩子报告")
    report = await get_report(db, user_id, child_id, date)
    return ParentReportOut(**report)


@router.get("/settings", response_model=ParentSettingOut)
async def get_settings_endpoint(
    child_id: str,
    user_id: UserIdDep = None,  # type: ignore[assignment]
    db: DbDep = None,  # type: ignore[assignment]
):
    owns = await verify_child_ownership(db, user_id, child_id)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    setting = await get_setting(db, user_id, child_id)
    return ParentSettingOut(**setting)


@router.put("/settings", response_model=ParentSettingOut)
async def update_settings_endpoint(
    payload: ParentSettingUpdateIn,
    user_id: UserIdDep = None,  # type: ignore[assignment]
    db: DbDep = None,  # type: ignore[assignment]
):
    owns = await verify_child_ownership(db, user_id, payload.childId)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    data = payload.model_dump(exclude={"childId"}, exclude_none=True)
    setting = await update_setting(db, user_id, payload.childId, data)
    return ParentSettingOut(**setting)
