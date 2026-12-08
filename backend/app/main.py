from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import assessment, auth, children, daily_task, learning, parent, speech
from app.core.config import settings
from app.db.prisma import connect_prisma, disconnect_prisma


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # 启动：连接数据库
    await connect_prisma()
    yield
    # 关闭：断开数据库连接
    await disconnect_prisma()


app = FastAPI(
    title="小星星英语 API",
    description="3-8 岁儿童英语启蒙 App 第一阶段后端",
    version="0.1.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS：第一阶段允许前端本地开发跨域
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 业务路由
api_prefix = "/api"
app.include_router(auth.router, prefix=api_prefix)
app.include_router(children.router, prefix=api_prefix)
app.include_router(assessment.router, prefix=api_prefix)
app.include_router(daily_task.router, prefix=api_prefix)
app.include_router(learning.router, prefix=api_prefix)
app.include_router(speech.router, prefix=api_prefix)
app.include_router(parent.router, prefix=api_prefix)


@app.get("/")
async def root():
    return {"name": "小星星英语 API", "version": "0.1.0", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}


# 静态音频文件：真人单词发音 MP3 由 download_audio 脚本下载至此目录
_audio_dir = Path(settings.STORAGE_DIR) / "audio"
_audio_dir.mkdir(parents=True, exist_ok=True)
app.mount("/api/audio", StaticFiles(directory=str(_audio_dir)), name="audio")

# 静态图片资源：DK 绘本裁切插图（随镜像分发，不走 uploads 卷）
_images_dir = Path(__file__).resolve().parent.parent / "assets" / "images"
_images_dir.mkdir(parents=True, exist_ok=True)
app.mount("/api/images", StaticFiles(directory=str(_images_dir)), name="images")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
    )
