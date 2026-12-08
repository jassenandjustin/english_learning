from prisma import Prisma
from prisma.errors import UniqueViolationError

from app.core.security import create_access_token, hash_password, verify_password


async def register(db: Prisma, email: str, name: str, password: str) -> tuple[str, dict]:
    """注册家长账号，返回 (token, user_dict)"""
    try:
        user = await db.user.create(
            data={
                "email": email,
                "name": name,
                "passwordHash": hash_password(password),
            }
        )
    except UniqueViolationError:
        raise ValueError("该邮箱已被注册")
    token = create_access_token(user.id)
    return token, _user_dict(user)


async def login(db: Prisma, email: str, password: str) -> tuple[str, dict]:
    user = await db.user.find_unique(where={"email": email})
    if user is None or not verify_password(password, user.passwordHash):
        raise ValueError("邮箱或密码错误")
    token = create_access_token(user.id)
    return token, _user_dict(user)


def _user_dict(user) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "createdAt": user.createdAt.isoformat(),
    }
