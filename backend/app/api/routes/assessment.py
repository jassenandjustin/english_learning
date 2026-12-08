from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.assessment import (
    AssessmentResultOut,
    AssessmentStartIn,
    AssessmentStartOut,
    AssessmentSubmitIn,
    QuestionOut,
)
from app.services.assessment_service import build_questions, grade_and_save
from app.services.child_service import verify_child_ownership

router = APIRouter(prefix="/assessment", tags=["assessment"])


@router.post("/start", response_model=AssessmentStartOut)
async def start_assessment(payload: AssessmentStartIn, user_id: UserIdDep, db: DbDep):
    owns = await verify_child_ownership(db, user_id, payload.childId)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    questions = await build_questions(db, payload.childId)
    return {"childId": payload.childId, "questions": [QuestionOut(**q) for q in questions]}


@router.post("/submit", response_model=AssessmentResultOut)
async def submit_assessment(payload: AssessmentSubmitIn, user_id: UserIdDep, db: DbDep):
    owns = await verify_child_ownership(db, user_id, payload.childId)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")
    result = await grade_and_save(
        db,
        payload.childId,
        [a.model_dump() for a in payload.answers],
    )
    return AssessmentResultOut(**result)
