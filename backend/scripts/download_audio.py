"""下载单词发音并更新数据库 audioUrl。

多源兜底策略（按顺序尝试，首个成功即用）：
  1. Free Dictionary API (dictionaryapi.dev) —— 真人录音 + 音标，免费无 key。
     音频 CDN 偶发 530（Cloudflare 源站故障）时快速失败，仅保留音标。
  2. 有道词典 dictvoice —— 真人录音，国内可达、稳定，常见词覆盖好。
     type=2 美音。免费无 key。
  3. edge-tts (微软 Edge 神经语音) —— 合成兜底，覆盖 100% 单词。

输出：MP3 文件写入 {STORAGE_DIR}/audio/{slug}.mp3，audioUrl 更新为 /api/audio/{slug}.mp3。
字母音 / 绘本句子仍用浏览器 TTS（mock:// 前缀）。

用法（在 backend/ 目录下执行）：
    python -m scripts.download_audio           # 下载所有单词发音（已存在跳过）
    python -m scripts.download_audio --force    # 强制重新下载
"""
import argparse
import asyncio
import hashlib
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from prisma import Prisma

from app.core.config import settings

try:
    import edge_tts  # 微软 Edge 神经语音（合成，兜底源）
    _HAS_EDGE_TTS = True
except ImportError:
    _HAS_EDGE_TTS = False

# Free Dictionary API —— 真人发音元数据
DICT_API = "https://api.dictionaryapi.dev/api/v2/entries/en/{word}"

# edge-tts 美音女声（自然、清晰，适合儿童模仿）
EDGE_VOICE = "en-US-AriaNeural"

# 字母名拼写（喂给 edge-tts 生成字母名发音：ay→/eɪ/ 即 A 的读音）
# 用拼写而非单字母，避免合成器把单字母读成不定冠词 /ə/ 等
LETTER_NAMES = {
    'a': 'ay', 'b': 'bee', 'c': 'cee', 'd': 'dee', 'e': 'ee',
    'f': 'eff', 'g': 'gee', 'h': 'aitch', 'i': 'eye', 'j': 'jay',
    'k': 'kay', 'l': 'ell', 'm': 'em', 'n': 'en', 'o': 'oh',
    'p': 'pee', 'q': 'cue', 'r': 'ar', 's': 'ess', 't': 'tee',
    'u': 'you', 'v': 'vee', 'w': 'double you', 'x': 'ex', 'y': 'why', 'z': 'zee',
}

# 字母拼读页的 CVC 单词（与前端 PhonicsPage 保持一致），生成慢速拼读音频
CVC_WORDS = ["cat", "dog", "pig", "hat", "sun", "bed"]

# 音频文件存储目录：{STORAGE_DIR}/audio/
AUDIO_DIR = Path(settings.STORAGE_DIR) / "audio"
AUDIO_URL_PREFIX = "/api/audio"


def slugify(word: str) -> str:
    """生成文件名 slug：小写 + 空格转连字符。"""
    return word.lower().strip().replace(" ", "-")


def _http_get(url: str, timeout: int = 15, retries: int = 2) -> bytes | None:
    """发起 GET 请求，返回响应体；失败自动重试，全部失败返回 None。"""
    for attempt in range(retries):
        try:
            req = urllib.request.Request(
                url,
                headers={"User-Agent": "EnglishLearningApp/0.1"},
            )
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except Exception:
            if attempt < retries - 1:
                time.sleep(2)
    return None


def find_best_audio(entries: list) -> str | None:
    """从词典 API 响应中提取最佳音频 URL（优先美音）。"""
    fallback = None
    for entry in entries:
        for p in entry.get("phonetics", []):
            audio = (p.get("audio") or "").strip()
            if not audio:
                continue
            if audio.startswith("//"):
                audio = "https:" + audio
            if "-us" in audio:
                return audio
            if fallback is None:
                fallback = audio
    return fallback


def find_phonetic(entries: list) -> str | None:
    """从词典 API 响应中提取音标文本（优先带音频的那条，否则首个非空）。"""
    fallback = None
    for entry in entries:
        # 顶层 phonetic 字段
        top = (entry.get("phonetic") or "").strip()
        if top and fallback is None:
            fallback = top
        for p in entry.get("phonetics", []):
            txt = (p.get("text") or "").strip()
            if not txt:
                continue
            # 若该条同时带音频，优先返回
            if (p.get("audio") or "").strip():
                return txt
            if fallback is None:
                fallback = txt
    return fallback or None


def _dict_lookup(word: str) -> list | None:
    """查询 dictionaryapi.dev，返回 entries 列表（失败返回 None）。"""
    api_url = DICT_API.format(word=urllib.parse.quote(word.lower()))
    raw = _http_get(api_url)
    if not raw:
        return None
    try:
        entries = json.loads(raw)
    except json.JSONDecodeError:
        return None
    if not isinstance(entries, list) or not entries:
        return None
    return entries


def _download_real_human(word: str) -> tuple[bytes | None, str | None]:
    """源 1：dictionaryapi.dev 真人录音 + 音标。返回 (audio_bytes, phonetic)。"""
    entries = _dict_lookup(word)
    if not entries:
        return None, None
    phonetic = find_phonetic(entries)
    remote_url = find_best_audio(entries)
    if not remote_url:
        return None, phonetic
    # 音频 CDN 偶发 530：单次尝试 + 短超时，失败快速降级，不重试浪费时间
    audio_data = _http_get(remote_url, timeout=8, retries=1)
    if not audio_data or len(audio_data) < 500:  # 530 错误页通常很小
        return None, phonetic
    # 简单校验是否为音频（MP3/Ogg 头）
    if audio_data[:2] == b"\xff\xfb" or audio_data[:4] == b"OggS" or audio_data[:2] == b"ID":
        return audio_data, phonetic
    return None, phonetic


def _download_youdao(word: str) -> bytes | None:
    """源 2：有道词典 dictvoice 真人录音（type=2 美音）。国内可达、稳定。"""
    url = f"https://dict.youdao.com/dictvoice?audio={urllib.parse.quote(word.lower())}&type=2"
    data = _http_get(url, timeout=10, retries=1)
    if not data or len(data) < 500:
        return None
    # MP3 同步字（0xFFFB / 0xFFF3 / 0xFFFA / ID3）
    if data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xfa", b"\xff\xf2") or data[:2] == b"ID":
        return data
    return None


async def _synthesize_edge_tts(text: str, rate: str | None = None) -> bytes | None:
    """源 3：edge-tts 神经语音合成。rate 如 '-40%' 可放慢语速（拼读练习用）。"""
    if not _HAS_EDGE_TTS:
        return None
    try:
        kwargs = {"rate": rate} if rate else {}
        comm = edge_tts.Communicate(text, EDGE_VOICE, **kwargs)
        chunks: list[bytes] = []
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                chunks.append(chunk["data"])
        data = b"".join(chunks)
        return data if data else None
    except Exception:
        return None


async def _generate_letter_audio(letter_lower: str) -> bytes | None:
    """用 edge-tts 生成单个字母名发音 MP3（ay→/eɪ/=A）。"""
    if not _HAS_EDGE_TTS:
        return None
    text = LETTER_NAMES.get(letter_lower, letter_lower)
    return await _synthesize_edge_tts(text)


async def _generate_letters(force: bool) -> tuple[int, int]:
    """生成 A-Z 字母名发音 → letter-a.mp3 ... letter-z.mp3。"""
    ok, skip, fail = 0, 0, 0
    print("\n🔤 生成 26 个字母名发音...")
    for letter in 'abcdefghijklmnopqrstuvwxyz':
        slug = f"letter-{letter}"
        target_url = f"{AUDIO_URL_PREFIX}/{slug}.mp3"
        audio_path = AUDIO_DIR / f"{slug}.mp3"
        if audio_path.exists() and not force:
            skip += 1
            continue
        data = await _generate_letter_audio(letter)
        if data:
            audio_path.write_bytes(data)
            ok += 1
            print(f"  ✓ {letter.upper()} → {slug}.mp3 ({len(data)//1024}KB)")
        else:
            fail += 1
            print(f"  ✗ {letter.upper()} — 生成失败")
        time.sleep(0.15)
    return ok, skip, fail


def sentence_slug(text: str) -> str:
    """句子 → 文件名 slug：小写，非字母数字序列转连字符，截断 70 字符。
    空文本/纯标点回退为短哈希。"""
    s = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    if not s:
        s = "s" + hashlib.md5((text or "").encode("utf-8")).hexdigest()[:8]
    return s[:70]


async def _generate_sentences(force: bool) -> tuple[int, int, int]:
    """为所有绘本句子合成 edge-tts 神经语音 MP3，audioUrl 由 mock:// 改为 /api/audio/。
    任意句子的真人录音无免费源，故用神经合成（音质远好于浏览器 TTS）。"""
    from prisma import Prisma
    db = Prisma()
    await db.connect()
    pages = await db.bookpage.find_many()
    ok, skip, fail = 0, 0, 0
    print(f"\n📖 合成 {len(pages)} 个绘本句子发音...")
    for p in pages:
        if not (p.text or "").strip():
            continue
        slug = sentence_slug(p.text)
        target_url = f"{AUDIO_URL_PREFIX}/{slug}.mp3"
        audio_path = AUDIO_DIR / f"{slug}.mp3"
        if audio_path.exists() and p.audioUrl == target_url and not force:
            skip += 1
            continue
        if not audio_path.exists() or force:
            data = await _synthesize_edge_tts(p.text)
            if not data:
                print(f"  ✗ {p.text[:30]:30s} — 合成失败")
                fail += 1
                time.sleep(0.1)
                continue
            audio_path.write_bytes(data)
        if p.audioUrl != target_url:
            await db.bookpage.update(where={"id": p.id}, data={"audioUrl": target_url})
        ok += 1
        size_kb = audio_path.stat().st_size // 1024
        print(f"  ✓ {p.text[:30]:30s} → {slug}.mp3 ({size_kb}KB)")
        time.sleep(0.05)
    await db.disconnect()
    return ok, skip, fail


async def _generate_word_sentences(force: bool) -> tuple[int, int, int]:
    """为单词例句合成 edge-tts 神经语音 → sent-{slug}.mp3，更新 sentenceAudioUrl。"""
    from prisma import Prisma
    db = Prisma()
    await db.connect()
    words = await db.word.find_many(where={"exampleText": {"not": None}})
    ok, skip, fail = 0, 0, 0
    print(f"\n📝 合成 {len(words)} 个单词例句发音...")
    for w in words:
        text = (w.exampleText or "").strip()
        if not text:
            continue
        slug = slugify(w.word)
        target_url = f"{AUDIO_URL_PREFIX}/sent-{slug}.mp3"
        audio_path = AUDIO_DIR / f"sent-{slug}.mp3"
        if audio_path.exists() and w.sentenceAudioUrl == target_url and not force:
            skip += 1
            continue
        if not audio_path.exists() or force:
            data = await _synthesize_edge_tts(text)
            if not data:
                print(f"  ✗ {w.word:15s} — 例句合成失败")
                fail += 1
                time.sleep(0.1)
                continue
            audio_path.write_bytes(data)
        if w.sentenceAudioUrl != target_url:
            await db.word.update(where={"id": w.id}, data={"sentenceAudioUrl": target_url})
        ok += 1
        print(f"  ✓ {w.word:15s} → sent-{slug}.mp3")
        time.sleep(0.05)
    await db.disconnect()
    return ok, skip, fail


async def _generate_cvc(force: bool) -> tuple[int, int, int]:
    """为 CVC 拼读单词生成慢速版音频 → {word}-slow.mp3（自然拼读慢速跟读）。"""
    ok, skip, fail = 0, 0, 0
    print(f"\n🔤 生成 {len(CVC_WORDS)} 个 CVC 慢速拼读音频...")
    for word in CVC_WORDS:
        audio_path = AUDIO_DIR / f"{word}-slow.mp3"
        if audio_path.exists() and not force:
            skip += 1
            continue
        data = await _synthesize_edge_tts(word, rate="-40%")
        if not data:
            print(f"  ✗ {word} — 慢速合成失败")
            fail += 1
            continue
        audio_path.write_bytes(data)
        ok += 1
        print(f"  ✓ {word} → {word}-slow.mp3")
        time.sleep(0.1)
    return ok, skip, fail


async def run(force: bool = False) -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    db = Prisma()
    await db.connect()

    words = await db.word.find_many()
    print(f"🎵 共 {len(words)} 个单词，开始下载发音...\n")

    ok_real, ok_youdao, ok_tts, skip, fail, phon = 0, 0, 0, 0, 0, 0

    # —— 单词发音下载 ——

    for word in words:
        slug = slugify(word.word)
        target_url = f"{AUDIO_URL_PREFIX}/{slug}.mp3"
        audio_path = AUDIO_DIR / f"{slug}.mp3"

        # 文件已存在 → 只更新 URL（不重新下载），除非 --force
        if audio_path.exists() and not force:
            if word.audioUrl != target_url:
                await db.word.update(
                    where={"id": word.id},
                    data={"audioUrl": target_url},
                )
            skip += 1
            continue

        # 源 1：真人录音（顺便拿音标）
        real_audio, phonetic = _download_real_human(word.word)

        # 若拿到音标且 DB 当前为空，先回填（即使音频失败也保留）
        if phonetic and not (word.phonetic or ""):
            await db.word.update(
                where={"id": word.id},
                data={"phonetic": phonetic},
            )
            phon += 1
            word.phonetic = phonetic  # 内存同步

        if real_audio:
            audio_path.write_bytes(real_audio)
            await db.word.update(
                where={"id": word.id},
                data={"audioUrl": target_url},
            )
            size_kb = len(real_audio) // 1024
            print(f"  ✓ {word.word:15s} → {slug}.mp3 ({size_kb}KB, 真人)")
            ok_real += 1
            time.sleep(0.3)
            continue

        # 源 2：有道词典真人录音（国内稳定）
        youdao_audio = _download_youdao(word.word)
        if youdao_audio:
            audio_path.write_bytes(youdao_audio)
            await db.word.update(
                where={"id": word.id},
                data={"audioUrl": target_url},
            )
            size_kb = len(youdao_audio) // 1024
            print(f"  ✓ {word.word:15s} → {slug}.mp3 ({size_kb}KB, 有道真人)")
            ok_youdao += 1
            time.sleep(0.2)
            continue

        # 源 3：edge-tts 神经语音兜底
        tts_audio = await _synthesize_edge_tts(word.word)
        if tts_audio:
            audio_path.write_bytes(tts_audio)
            await db.word.update(
                where={"id": word.id},
                data={"audioUrl": target_url},
            )
            size_kb = len(tts_audio) // 1024
            print(f"  ✓ {word.word:15s} → {slug}.mp3 ({size_kb}KB, TTS)")
            ok_tts += 1
            time.sleep(0.2)
            continue

        print(f"  ✗ {word.word:15s} — 所有源均失败（前端 TTS 兜底）")
        fail += 1
        time.sleep(0.2)

    await db.disconnect()

    # —— 字母名发音生成（A-Z） ——
    l_ok, l_skip, l_fail = await _generate_letters(force)

    # —— CVC 慢速拼读（自然拼读页） ——
    c_ok, c_skip, c_fail = await _generate_cvc(force)

    # —— 单词例句发音合成（edge-tts 神经语音）——
    ws_ok, ws_skip, ws_fail = await _generate_word_sentences(force)

    # —— 绘本句子发音合成（edge-tts 神经语音）——
    s_ok, s_skip, s_fail = await _generate_sentences(force)

    src_note = ""
    if not _HAS_EDGE_TTS:
        src_note = "（⚠️  未安装 edge-tts，仅尝试真人源）"
    print(f"\n✅ 单词：{ok_real} 真人(dict), {ok_youdao} 真人(有道), {ok_tts} 神经TTS, {skip} 已存在跳过, {fail} 失败, {phon} 补音标 {src_note}")
    print(f"✅ 字母：{l_ok} 生成, {l_skip} 已存在跳过, {l_fail} 失败")
    print(f"✅ CVC 拼读：{c_ok} 生成, {c_skip} 已存在跳过, {c_fail} 失败")
    print(f"✅ 单词例句：{ws_ok} 合成, {ws_skip} 已存在跳过, {ws_fail} 失败")
    print(f"✅ 句子：{s_ok} 合成, {s_skip} 已存在跳过, {s_fail} 失败")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="下载单词发音")
    parser.add_argument("--force", action="store_true", help="强制重新下载所有单词")
    args = parser.parse_args()
    asyncio.run(run(force=args.force))
