from fastapi import APIRouter, HTTPException, status

from app.api.deps import DbDep, UserIdDep
from app.schemas.auth import AuthOut, LoginIn, RegisterIn, UserOut
from app.services.auth_service import login, register

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=AuthOut, status_code=status.HTTP_201_CREATED)
async def register_endpoint(payload: RegisterIn, db: DbDep):
    try:
        token, user = await register(db, payload.email, payload.name, payload.password)
    except ValueError as e:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(e))
    return {"token": token, "user": UserOut(**user)}


@router.post("/login", response_model=AuthOut)
async def login_endpoint(payload: LoginIn, db: DbDep):
    try:
        token, user = await login(db, payload.email, payload.password)
    except ValueError:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "邮箱或密码错误")
    return {"token": token, "user": UserOut(**user)}


@router.get("/me", response_model=UserOut)
async def me_endpoint(user_id: UserIdDep, db: DbDep):
    user = await db.user.find_unique(where={"id": user_id})
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "用户不存在")
    return UserOut(
        id=user.id,
        email=user.email,
        name=user.name,
        createdAt=user.createdAt.isoformat(),
    )
