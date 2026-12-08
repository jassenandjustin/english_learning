"""Redis 缓存封装。

提供带降级的 JSON 缓存：Redis 不可用时直接返回 None / 跳过写入，
接口仍然可用（直接查库），不影响第一阶段开发体验。

TODO: 后续可为热点数据（词库、绘本、每日任务）补充缓存失效策略。
"""
import json
from typing import Any

import redis.asyncio as redis

from app.core.config import settings

_pool: redis.ConnectionPool | None = None


def _get_pool() -> redis.ConnectionPool:
    global _pool
    if _pool is None:
        _pool = redis.ConnectionPool.from_url(
            settings.REDIS_URL,
            decode_responses=True,
            max_connections=20,
        )
    return _pool


async def cache_get(key: str) -> Any | None:
    try:
        client = redis.Redis(connection_pool=_get_pool())
        raw = await client.get(key)
        return json.loads(raw) if raw is not None else None
    except Exception:
        return None


async def cache_set(key: str, value: Any, ttl_seconds: int = 300) -> None:
    try:
        client = redis.Redis(connection_pool=_get_pool())
        await client.set(key, json.dumps(value, ensure_ascii=False), ex=ttl_seconds)
    except Exception:
        pass


async def cache_delete(key: str) -> None:
    try:
        client = redis.Redis(connection_pool=_get_pool())
        await client.delete(key)
    except Exception:
        pass
