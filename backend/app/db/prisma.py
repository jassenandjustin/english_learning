from prisma import Prisma

# Prisma 客户端单例（pytest 场景下 event loop 存在差异，这里保持简单单例）
_client: Prisma | None = None


def get_prisma() -> Prisma:
    global _client
    if _client is None:
        _client = Prisma(auto_register=True)
    return _client


async def connect_prisma() -> Prisma:
    """FastAPI lifespan 中调用，启动时连接数据库"""
    client = get_prisma()
    if not client.is_connected():
        await client.connect()
    return client


async def disconnect_prisma() -> None:
    """应用退出时断开连接"""
    global _client
    if _client is not None and _client.is_connected():
        await _client.disconnect()
        _client = None
