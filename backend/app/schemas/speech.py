from pydantic import BaseModel


class SpeechScoreOut(BaseModel):
    score: int
    feedback: str
    level: str  # excellent | good | try_again

    # 预留能力字段：接入真实语音服务后置为 true
    supportAsr: bool = False
    supportTts: bool = False
    supportPronunciationScore: bool = False


class SpeechRecord(BaseModel):
    """跟读提交结果（含学习记录信息）"""
    score: SpeechScoreOut
    todaySpeakingCount: int
