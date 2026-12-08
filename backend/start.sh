#!/bin/sh
# 后端启动脚本：等待数据库就绪 → 同步表结构 → 写入种子数据 → 启动服务
set -e

echo "⏳ 等待 PostgreSQL 就绪..."
# 简单轮询，依赖容器内的 psql 不可用则跳过
for i in $(seq 1 30); do
  if prisma db push --accept-data-loss 2>/dev/null; then
    break
  fi
  echo "  数据库尚未就绪，重试 ($i/30)..."
  sleep 2
done

echo "📦 同步表结构..."
prisma db push --accept-data-loss

echo "🌱 写入种子数据..."
python -m seeds.seed || echo "  种子数据已存在，跳过"

# 音频下载耗时较长（首次约 30-60 分钟），放后台执行，不阻塞 API 服务启动
# 进度查看：docker compose exec backend tail -f /tmp/download_audio.log
echo "🎵 下载真人单词发音（后台执行，日志 /tmp/download_audio.log）..."
(python -m scripts.download_audio || echo "  发音下载失败(可能无网络)，前端将用浏览器 TTS 兜底") > /tmp/download_audio.log 2>&1 &

echo "🚀 启动 FastAPI..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
