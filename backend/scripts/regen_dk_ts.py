"""从已有 dk_data.json 重新生成 dkData.ts（去重 DK_WORD_EMOJI，避免 TS1117）。
不重新翻译，秒级完成。
"""
import json
import re
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

JSON_PATH = Path(__file__).resolve().parent.parent / "seeds" / "dk_data.json"
TS_PATH = Path(__file__).resolve().parent.parent.parent / "frontend" / "src" / "data" / "dkData.ts"


def slugify(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", "")).strip('-')


def js(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n") + "'"


def main():
    d = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    words, books = d["words"], d["books"]
    ts = ["// 自动生成：DK1000UsefulWords 提取数据（单词+绘本+emoji）。勿手改。\n",
          "import type { Word, Book } from '@/types'\n\n"]

    ts.append("export const DK_WORDS: Word[] = [\n")
    for i, w in enumerate(words):
        ts.append(
            f"  {{ id: 'dk{i+1}', word: {js(w['word'])}, translation: {js(w['translation'])}, "
            f"phonetic: {js(w.get('phonetic',''))}, audioUrl: 'mock://{slugify(w['word'])}', imageUrl: '', "
            f"category: '{w['category']}', level: {w['level']} }},\n"
        )
    ts.append("]\n\n")

    ts.append("export const DK_BOOKS: Book[] = [\n")
    for bi, b in enumerate(books):
        ts.append("  {\n")
        ts.append(f"    id: 'dkb{bi+1}', title: {js(b['title'])}, coverUrl: '', level: {b['level']}, "
                  f"description: {js(b['description'])}, totalPages: {len(b['pages'])},\n")
        ts.append("    pages: [\n")
        for pi, p in enumerate(b["pages"]):
            ts.append(
                f"      {{ id: 'dkb{bi+1}p{pi+1}', pageNumber: {pi+1}, imageUrl: '', "
                f"text: {js(p['text'])}, audioUrl: {js('mock://' + p['text'])}, "
                f"translation: {js(p['translation'])} }},\n"
            )
        ts.append("    ],\n  },\n")
    ts.append("]\n\n")

    # DK_WORD_EMOJI 去重
    ts.append("export const DK_WORD_EMOJI: Record<string, string> = {\n")
    seen = set()
    for w in words:
        if w.get("emoji"):
            key = w["word"].lower()
            if key in seen:
                continue
            seen.add(key)
            ts.append(f"  {js(key)}: {js(w['emoji'])},\n")
    ts.append("}\n")

    TS_PATH.parent.mkdir(parents=True, exist_ok=True)
    TS_PATH.write_text("".join(ts), encoding="utf-8")
    print(f"[OK] wrote {TS_PATH}  ({len(words)} words, {len(books)} books, {len(seen)} unique emoji)")


if __name__ == "__main__":
    main()
