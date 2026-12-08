"""从 DK1000UsefulWords2018.pdf 裁切故事页插图，供绘本内页/封面展示。

产出：backend/assets/images/books/{slug}-p{n}.png  +  {slug}-cover.png
  - p{n}：该 story PDF 页区间内第 n 页（1-based）的整页插图（dpi=150）
  - cover：取首页插图作为封面

这些 PNG 是静态资源，提交进仓库，Docker 构建时 COPY 进镜像，走 /api/images。
seed.py 按 {slug}-p*.png glob 并在绘本页间循环复用（文本页数 > 插图数时）。

本地运行（不进容器）：
  cd backend && python -m scripts.extract_dk_images
"""
import re
import sys
from pathlib import Path

# Windows 控制台默认 GBK
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

import pymupdf

PDF_PATH = Path(r"D:\projects\english_learning\DK1000UsefulWords2018.pdf")
OUT_DIR = Path(r"D:\projects\english_learning\backend\assets\images\books")

STORY_SLUG = {
    "All in a day": "all-in-a-day",
    "Tink's story": "tinks-story",
    "Let's play school": "lets-play-school",
    "Where will we go?": "where-will-we-go",
    "Let's make up a story": "lets-make-up-a-story",
}

DPI = 150


def parse_toc_stories(doc):
    """返回 [(title, start, end)] 仅 story 项。end 取下一个 TOC 条目（任意类型）的页码-1。"""
    toc = doc.get_toc()
    all_items = []  # (name, page, kind)
    for lvl, title, page in toc:
        if lvl != 2:
            continue
        m = re.match(r'^\d+\s+(.*)$', title)
        name = m.group(1) if m else title
        if name.startswith("Story:"):
            all_items.append((name[len("Story:"):].strip(), page, "story"))
        else:
            all_items.append((name, page, "cat"))
    result = []
    for i, (name, start, kind) in enumerate(all_items):
        if kind != "story":
            continue
        end = all_items[i + 1][1] - 1 if i + 1 < len(all_items) else doc.page_count
        result.append((name, start, end))
    return result


def main():
    doc = pymupdf.open(str(PDF_PATH))
    stories = parse_toc_stories(doc)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total = 0
    for title, start, end in stories:
        # PDF TOC 用弯引号 '，归一化为直引号再查 slug
        norm = title.replace("’", "'")
        slug = STORY_SLUG.get(norm)
        if not slug:
            print(f"  [WARN] no slug for {title}")
            continue
        page_imgs = []
        for offset, pno in enumerate(range(start - 1, end), start=1):
            page = doc[pno]
            pix = page.get_pixmap(dpi=DPI)
            out = OUT_DIR / f"{slug}-p{offset}.png"
            pix.save(str(out))
            page_imgs.append(out)
            total += 1
        # 封面 = 首页
        if page_imgs:
            cover = OUT_DIR / f"{slug}-cover.png"
            cover.write_bytes(page_imgs[0].read_bytes())
            total += 1
        print(f"  [story] {title} -> {slug}: {len(page_imgs)} page imgs + cover")
    print(f"[OK] wrote {total} PNGs to {OUT_DIR}")


if __name__ == "__main__":
    main()
