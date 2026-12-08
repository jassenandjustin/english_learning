from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from prisma import Prisma

from app.core.security import decode_access_token
from app.db.prisma import get_prisma


async def get_db() -> Prisma:
    """FastAPI 依赖：注入 Prisma 客户端"""
    return get_prisma()


DbDep = Annotated[Prisma, Depends(get_db)]


async def get_current_user_id(
    authorization: Annotated[str | None, Header()] = None,
) -> str:
    """从 Authorization: Bearer <token> 解析当前家长 ID"""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "未登录")
    token = authorization.split(" ", 1)[1].strip()
    user_id = decode_access_token(token)
    if not user_id:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "登录已过期，请重新登录")
    return user_id


UserIdDep = Annotated[str, Depends(get_current_user_id)]
