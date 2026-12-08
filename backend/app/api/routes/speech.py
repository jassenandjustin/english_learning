from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.speech import SpeechRecord, SpeechScoreOut
from app.services.child_service import verify_child_ownership
from app.services.speech_service import save_speech_record

router = APIRouter(tags=["speech"])


@router.post("/speech/mock-score", response_model=SpeechRecord)
async def mock_score_endpoint(
    audio: UploadFile | None = File(None),
    target_word: str = Form(...),
    child_id: str = Form(...),
    user_id: UserIdDep = None,  # type: ignore[assignment]
    db: DbDep = None,  # type: ignore[assignment]
):
    """第一阶段 Mock 跟读评分。

    接收前端录音（webm）与目标单词，返回模拟分数与鼓励语。
    TODO: 接入真实 ASR / 发音评分服务后将 supportAsr 等字段置为 true。
    """
    owns = await verify_child_ownership(db, user_id, child_id)
    if not owns:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "无权操作该孩子档案")

    audio_bytes = await audio.read() if audio else b""
    result = await save_speech_record(db, child_id, target_word, len(audio_bytes))
    return SpeechRecord(
        score=SpeechScoreOut(**result["score"]),
        todaySpeakingCount=result["todaySpeakingCount"],
    )
