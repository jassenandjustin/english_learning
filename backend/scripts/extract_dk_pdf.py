"""从 DK1000UsefulWords2018.pdf 提取单词 + 故事，翻译，输出单一数据源。

产出：
  backend/seeds/dk_data.json           — seed.py 读取
  frontend/src/data/dkData.ts          — 前端 mockData 导入（DK_WORDS / DK_BOOKS / DK_WORD_EMOJI）

逻辑：
  - PDF 内置 TOC → 23 分类 + 5 story，每个含 PDF 页码区间 [start, next-1]
  - 分类页：取 size≤13 的短标签 span（排除标题/页码/单字母）→ 单词
  - 故事页：取 size 17-22 的叙述 span，按阅读序拼接 → 按句号切分 → 绘本页
  - deep-translator 批量翻译 EN→ZH（换行符分隔，分块）
  - 词长启发式分配 level（≤4→L1, 5-6→L2, ≥7→L3）
  - 内置常见词 emoji 映射，未命中留给前端按分类默认 icon 兜底

本地运行（不进容器）：
  cd backend && python -m scripts.extract_dk_pdf
"""
import json
import re
import sys
import time
from pathlib import Path

# Windows 控制台默认 GBK，emoji 字符会崩 → 强制 utf-8
try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

import pymupdf

PDF_PATH = Path(r"D:\projects\english_learning\DK1000UsefulWords2018.pdf")
OUT_JSON = Path(r"D:\projects\english_learning\backend\seeds\dk_data.json")
OUT_TS = Path(r"D:\projects\english_learning\frontend\src\data\dkData.ts")

# DK 标题 → 分类 key（复用现有 4 个：body/family/clothes/food；新增 19 个）
CATEGORY_KEY = {
    "Me and my body": "body",
    "My family and friends": "family",
    "Things to wear": "clothes",
    "Food and drink": "food",
    "Around the house": "house",
    "Toys and playtime": "toys",
    "In the kitchen": "kitchen",
    "Favorite pets": "pets",
    "In the yard": "yard",
    "Describing people": "people",
    "In the country": "country",
    "In the city": "city",
    "Around the farm": "farm",
    "Animals in the wild": "wild-animals",
    "River, lake, and sea animals": "sea-animals",
    "Full speed ahead!": "transport",
    "Noisy words! Noisy animal words!": "noisy-words",
    "What people do": "jobs",
    "All sorts of places": "places",
    "Colors, shapes, and numbers": "colors-shapes-numbers",
    "Time, seasons, and weather": "time-weather",
    "Story time": "story-time",
    "Wonderful words!": "wonderful-words",
}

# 故事标题 → slug + level
STORY_META = {
    "All in a day": ("all-in-a-day", 1),
    "Tink's story": ("tinks-story", 1),
    "Let's play school": ("lets-play-school", 2),
    "Where will we go?": ("where-will-we-go", 2),
    "Let's make up a story": ("lets-make-up-a-story", 3),
}

# 常见词 → emoji（覆盖高频词，未命中由前端按分类默认 icon 兜底）
EMOJI = {
    # body
    "head": "🙂", "face": "😀", "eye": "👁️", "ear": "👂", "nose": "👃", "mouth": "👄",
    "tooth": "🦷", "teeth": "🦷", "tongue": "👅", "hair": "💇", "neck": "👤", "shoulder": "🤷",
    "arm": "💪", "elbow": "💪", "hand": "✋", "hands": "✋", "finger": "👆", "fingers": "👆",
    "thumb": "👍", "nail": "💅", "chest": "🫁", "back": "🔙", "stomach": "🤰", "leg": "🦵",
    "knee": "🦵", "foot": "🦶", "feet": "🦶", "toes": "🦶", "bottom": "🍑",
    "soap": "🧼", "shampoo": "🧴", "sunblock": "🧴", "toothbrush": "🪥", "hairbrush": "🪮",
    "tissues": "🧻",
    # family
    "mom": "👩", "dad": "👨", "baby": "👶", "sister": "👧", "brother": "👦",
    "grandma": "👵", "grandpa": "👴", "uncle": "🧑", "aunt": "👩", "cousin": "🧒",
    "family": "👨‍👩‍👧‍👦", "parents": "👨‍👩‍👦", "friend": "🧑‍🤝‍🧑", "friends": "🧑‍🤝‍🧑",
    # clothes
    "hat": "🧢", "cap": "🧢", "shirt": "👕", "t-shirt": "🎽", "jacket": "🧥", "dress": "👗",
    "skirt": "👚", "pants": "👖", "shorts": "🩳", "jeans": "👖", "coat": "🧥", "scarf": "🧣",
    "gloves": "🧤", "mittens": "🧤", "socks": "🧦", "shoe": "👟", "shoes": "👟", "boots": "🥾",
    "sneakers": "👟", "tie": "👔", "belt": "🔗", "pajamas": "🩲", "underwear": "🩲",
    # food
    "apple": "🍎", "banana": "🍌", "orange": "🍊", "pear": "🍐", "strawberry": "🍓",
    "grape": "🍇", "grapes": "🍇", "watermelon": "🍉", "lemon": "🍋", "peach": "🍑",
    "cherry": "🍒", "pineapple": "🍍", "mango": "🥭", "tomato": "🍅", "carrot": "🥕",
    "corn": "🌽", "potato": "🥔", "onion": "🧅", "bread": "🍞", "rice": "🍚", "cake": "🎂",
    "cookie": "🍪", "cookies": "🍪", "cheese": "🧀", "egg": "🥚", "eggs": "🥚", "milk": "🥛",
    "juice": "🧃", "tea": "🍵", "water": "💧", "soup": "🍲", "sandwich": "🥪",
    "hamburger": "🍔", "burger": "🍔", "pizza": "🍕", "pasta": "🍝", "noodle": "🍜",
    "noodles": "🍜", "ice cream": "🍦", "chocolate": "🍫", "candy": "🍬", "candies": "🍬",
    "honey": "🍯", "butter": "🧈", "jam": "🍓", "salt": "🧂", "pepper": "🧂", "sugar": "🍬",
    "oatmeal": "🥣", "cereal": "🥣", "yogurt": "🥛", "butterfly": "🦋",
    # house
    "house": "🏠", "home": "🏠", "door": "🚪", "window": "🪟", "wall": "🧱", "floor": "🔲",
    "ceiling": "🏢", "stair": "🪜", "stairs": "🪜", "rug": "🟥", "carpet": "🟥", "clock": "🕰️",
    "lamp": "💡", "light": "💡", "light bulb": "💡", "candle": "🕯️", "mirror": "🪞",
    "picture": "🖼️", "plant": "🪴", "vase": "🏵️", "book": "📖", "books": "📚", "key": "🔑",
    "keys": "🔑", "trash can": "🗑️", "bin": "🗑️", "basket": "🧺",
    # toys
    "toy": "🧸", "toys": "🧸", "ball": "⚽", "doll": "🪆", "teddy bear": "🧸", "bear": "🧸",
    "blocks": "🧱", "puzzle": "🧩", "book": "📖", "crayon": "🖍️", "crayons": "🖍️",
    "pencil": "✏️", "pen": "🖊️", "paper": "📄", "scissors": "✂️", "glue": "🩹", "paint": "🎨",
    "brush": "🖌️", "drum": "🥁", "guitar": "🎸", "trumpet": "🎺", "xylophone": "🎵",
    "kite": "🪁", "balloon": "🎈", "bubbles": "🫧", "robot": "🤖", "cards": "🃏", "game": "🎮",
    # kitchen
    "kitchen": "🍳", "stove": "🍲", "oven": "🍞", "fridge": "🧊", "refrigerator": "🧊",
    "sink": "🚰", "faucet": "🚰", "pot": "🍲", "pan": "🍳", "frying pan": "🍳", "bowl": "🥣",
    "plate": "🍽️", "cup": "🥤", "glass": "🥃", "mug": "☕", "fork": "🍴", "spoon": "🥄",
    "knife": "🔪", "chopsticks": "🥢", "teapot": "🫖", "table": "🍽️", "chair": "🪑",
    "high chair": "🪑", "tray": "🍽️", "napkin": "🧻", "dish": "🍽️", "dishes": "🍽️",
    # pets
    "cat": "🐱", "kitten": "🐈", "dog": "🐶", "puppy": "🐕", "pup": "🐕", "rabbit": "🐰",
    "bunny": "🐰", "hamster": "🐹", "fish": "🐟", "goldfish": "🐠", "parakeet": "🦜",
    "bird": "🐦", "parrot": "🦜", "guinea pig": "🐹", "mouse": "🐭", "lizard": "🦎",
    "turtle": "🐢", "tortoise": "🐢", "snake": "🐍", "spider": "🕷️", "cage": "🪤",
    "bowl": "🥣", "bone": "🦴", "lead": "🦮", "leash": "🦮", "carrier": "👜",
    # yard
    "yard": "🏡", "garden": "🌷", "flower": "🌸", "flowers": "🌷", "rose": "🌹", "roses": "🌹",
    "tree": "🌳", "leaf": "🍃", "leaves": "🍃", "branch": "🌿", "bush": "🌲", "grass": "🌱",
    "lawn": "🌱", "fence": "🚧", "shed": "🏚️", "soil": "🟤", "seed": "🌱", "seeds": "🌱",
    "bulb": "🧅", "bulbs": "🧅", "trowel": "🪏", "wheelbarrow": "🛒", "watering can": "🚿",
    "ladybug": "🐞", "fly": "🪰", "bee": "🐝", "worm": "🪱", "snail": "🐌", "web": "🕸️",
    "birdhouse": "🐦", "sandcastle": "🏖️", "sandcastles": "🏖️", "sandbox": "🏖️",
    "bucket": "🪣", "shovel": "🪏", "bench": "🪑",
    # people / describing
    "boy": "👦", "girl": "👧", "man": "👨", "woman": "👩", "child": "🧒", "children": "🧒",
    "person": "🧑", "people": "👥", "baby": "👶", "tall": "📐", "short": "📏", "big": "🔵",
    "small": "⚪", "happy": "😀", "sad": "😢", "angry": "😠", "scared": "😱", "tired": "🥱",
    "surprised": "😮", "silly": "🤪", "old": "👴", "young": "👶", "strong": "💪",
    "fast": "💨", "slow": "🐢", "kind": "😇", "friendly": "🤗",
    # country
    "tree": "🌳", "mountain": "⛰️", "mountains": "🏔️", "hill": "⛰️", "river": "🏞️",
    "lake": "🏞️", "field": "🌾", "forest": "🌲", "farm": "🚜", "path": "🛤️", "road": "🛣️",
    "bridge": "🌉", "fence": "🚧", "barn": "🏚️", "hay": "🌾", "flower": "🌼", "sky": "🌅",
    "cloud": "☁️", "clouds": "☁️", "sun": "☀️", "moon": "🌙", "star": "⭐", "stars": "✨",
    # city
    "city": "🏙️", "building": "🏢", "buildings": "🏙️", "shop": "🏪", "store": "🏪",
    "school": "🏫", "hospital": "🏥", "library": "📚", "bank": "🏦", "office": "🏢",
    "street": "🛣️", "road": "🛣️", "sidewalk": "🚶", "bridge": "🌉", "park": "🏞️",
    "parking lot": "🅿️", "traffic light": "🚦", "sign": "🪧", "mailbox": "📮", "trash": "🗑️",
    "bench": "🪑", "fountain": "⛲", "statue": "🗿",
    # farm
    "farm": "🚜", "farmer": "🧑‍🌾", "tractor": "🚜", "barn": "🏚️", "silo": "🏛️",
    "hay": "🌾", "fence": "🚧", "field": "🌾", "corn": "🌽", "wheat": "🌾", "vegetable": "🥬",
    "vegetables": "🥬", "cow": "🐄", "pig": "🐷", "sheep": "🐑", "goat": "🐐", "horse": "🐴",
    "donkey": "🫏", "chicken": "🐔", "hen": "🐔", "rooster": "🐓", "chick": "🐤",
    "duck": "🦆", "goose": "🪿", "turkey": "🦃", "cat": "🐱", "dog": "🐶", "mouse": "🐭",
    # wild animals
    "lion": "🦁", "tiger": "🐯", "leopard": "🐆", "cheetah": "🐆", "zebra": "🦓", "giraffe": "🦒",
    "elephant": "🐘", "hippo": "🦛", "rhino": "🦏", "monkey": "🐒", "ape": "🦍", "gorilla": "🦍",
    "bear": "🐻", "panda": "🐼", "kangaroo": "🦘", "fox": "🦊", "wolf": "🐺", "deer": "🦌",
    "squirrel": "🐿️", "rabbit": "🐰", "frog": "🐸", "snake": "🐍", "crocodile": "🐊",
    "alligator": "🐊", "turtle": "🐢", "lizard": "🦎", "camel": "🐫", "hippopotamus": "🦛",
    # sea animals
    "fish": "🐟", "shark": "🦈", "whale": "🐳", "dolphin": "🐬", "octopus": "🐙", "squid": "🦑",
    "crab": "🦀", "lobster": "🦞", "shrimp": "🦐", "jellyfish": "🪼", "starfish": "⭐",
    "seahorse": "🐘", "seal": "🦭", "walrus": "🦭", "penguin": "🐧", "otter": "🦦", "shell": "🐚",
    "seaweed": "🌿", "coral": "🪸", "wave": "🌊", "waves": "🌊", "boat": "⛵", "ship": "🚢",
    # transport
    "car": "🚗", "truck": "🚚", "bus": "🚌", "van": "🚐", "taxi": "🚕", "bike": "🚲",
    "bicycle": "🚲", "motorcycle": "🏍️", "scooter": "🛵", "train": "🚂", "subway": "🚇",
    "plane": "✈️", "airplane": "✈️", "helicopter": "🚁", "boat": "⛵", "ship": "🚢",
    "rocket": "🚀", "tractor": "🚜", "fire engine": "🚒", "ambulance": "🚑", "police car": "🚓",
    "wheel": "⚙️", "wheels": "⚙️", "road": "🛣️", "wheel": "⚙️",
    # jobs
    "teacher": "👩‍🏫", "doctor": "👩‍⚕️", "nurse": "👩‍⚕️", "farmer": "🧑‍🌾", "chef": "👨‍🍳",
    "cook": "👨‍🍳", "baker": "👨‍🍳", "police officer": "👮", "firefighter": "🧑‍🚒",
    "pilot": "👨‍✈️", "sailor": "⚓", "artist": "👨‍🎨", "musician": "👨‍🎤", "scientist": "🧑‍🔬",
    "dentist": "🦷", "vet": "🩺", "carpenter": "🔨", "builder": "👷", "driver": "🚗",
    # places
    "park": "🏞️", "playground": "🛝", "school": "🏫", "store": "🏪", "market": "🏪",
    "library": "📚", "museum": "🏛️", "zoo": "🦁", "beach": "🏖️", "pool": "🏊", "swimming pool": "🏊",
    "gym": "🤸", "restaurant": "🍽️", "cafe": "☕", "bakery": "🥐", "farm": "🚜", "forest": "🌲",
    "mountain": "⛰️", "island": "🏝️", "desert": "🏜️", "airport": "🛫", "station": "🚉",
    "hospital": "🏥", "church": "⛪", "castle": "🏰",
    # colors shapes numbers
    "red": "🔴", "blue": "🔵", "yellow": "💛", "green": "💚", "orange": "🟠", "purple": "🟣",
    "pink": "💗", "black": "⚫", "white": "⚪", "gray": "⬜", "grey": "⬜", "brown": "🟫",
    "gold": "🟨", "silver": "🔘", "circle": "⭕", "square": "⬜", "triangle": "🔺", "star": "⭐",
    "heart": "❤️", "oval": "🥚", "diamond": "💎", "rectangle": "▭", "one": "1️⃣", "two": "2️⃣",
    "three": "3️⃣", "four": "4️⃣", "five": "5️⃣", "six": "6️⃣", "seven": "7️⃣", "eight": "8️⃣",
    "nine": "9️⃣", "ten": "🔟", "zero": "0️⃣",
    # time weather
    "sun": "☀️", "moon": "🌙", "cloud": "☁️", "rain": "🌧️", "snow": "❄️", "wind": "💨",
    "storm": "⛈️", "rainbow": "🌈", "ice": "🧊", "fog": "🌫️", "morning": "🌅", "afternoon": "🌇",
    "evening": "🌆", "night": "🌃", "day": "☀️", "week": "📆", "month": "📅", "year": "🗓️",
    "spring": "🌸", "summer": "☀️", "fall": "🍂", "autumn": "🍂", "winter": "⛄", "season": "🍂",
    "calendar": "📅", "watch": "⌚", "hand": "✋",
    # misc
    "ball": "⚽", "balloon": "🎈", "gift": "🎁", "present": "🎁", "cake": "🎂", "party": "🎉",
    "music": "🎵", "song": "🎵", "dance": "💃", "story": "📖", "book": "📖", "letter": "✉️",
    "word": "🔤", "words": "🔤", "number": "🔢", "numbers": "🔢", "color": "🎨", "colors": "🎨",
    "shape": "⭐", "shapes": "⭐", "money": "💰", "coin": "🪙", "ring": "💍", "crown": "👑",
    "treasure": "💎", "map": "🗺️", "compass": "🧭", "flag": "🚩", "globe": "🌍",
    "computer": "💻", "phone": "📱", "camera": "📷", "television": "📺", "tv": "📺", "radio": "📻",
    "umbrella": "☂️", "glasses": "👓", "watch": "⌚", "backpack": "🎒", "bag": "👜",
}


# MyMemory 批量对齐会漏译/误译的词，人工校正（小词、口语、同形异义等）
TRANSLATION_OVERRIDE = {
    "arm": "手臂", "bottom": "屁股", "stand": "站", "talk": "说话", "balance": "平衡",
    "gran": "奶奶", "pa": "爸爸", "pop": "爷爷", "nan": "奶奶", "ma": "妈妈", "grandpop": "爷爷",
    "barrette": "发夹", "button": "按钮", "table": "桌子", "picture": "图片", "tepee": "帐篷",
    "top": "顶部", "hutch": "笼舍", "web": "蜘蛛网", "string": "绳子", "woodlouse": "鼠妇",
    "long": "长的", "kind": "友善的", "sad": "伤心的", "site": "地点", "coop": "鸡舍",
    "stable": "马厩", "foot": "脚", "back": "背部", "mouth": "嘴", "wave": "挥手",
    "roll": "翻滚", "sit": "坐", "walk": "走", "laugh": "笑", "jump": "跳", "bend": "弯腰",
    "clap": "拍手", "stretch": "伸展", "stomp": "跺脚", "listen": "听", "talk": "说话",
    "touching": "触摸", "seeing": "视觉", "hearing": "听觉", "tasting": "味觉", "smelling": "嗅觉",
    "oatmeal": "燕麦粥", "snuggle": "依偎", "den": "小窝", "scoot": "骑车", "hutch": "笼舍",
    "backpack": "背包", "tepee": "帐篷", "owlet": "小猫头鹰", "foal": "小马驹", "lambs": "羊羔",
    "chicks": "小鸡", "rooster": "公鸡", "crow": "乌鸦", "barn owl": "谷仓猫头鹰",
    "wild rabbits": "野兔", "sneakers": "运动鞋", "mittens": "连指手套", "pajamas": "睡衣",
    "scarf": "围巾", "gloves": "手套", "t-shirt": "T恤", "jacket": "夹克",
}


def parse_toc(doc):
    """返回 [(title, pdf_start, pdf_end, kind)]  kind='category'|'story'"""
    toc = doc.get_toc()
    items = []  # (title, page, kind)
    for lvl, title, page in toc:
        if lvl != 2:
            continue
        # title 形如 "8 Me and my body" 或 "16 Story: All in a day"
        # 去掉开头的印刷页码
        m = re.match(r'^\d+\s+(.*)$', title)
        name = m.group(1) if m else title
        if name.startswith("Story:"):
            items.append((name[len("Story:"):].strip(), page, "story"))
        else:
            items.append((name, page, "category"))
    # 计算区间 [start, next_start-1]
    result = []
    for i, (name, start, kind) in enumerate(items):
        end = items[i + 1][1] - 1 if i + 1 < len(items) else doc.page_count
        result.append((name, start, end, kind))
    return result


def extract_category_words(doc, start, end):
    """分类页：取 size≤13 的短标签 span → 单词列表（去重保序）。"""
    words = []
    seen = set()
    for pno in range(start - 1, end):  # PDF 0-indexed
        page = doc[pno]
        d = page.get_text("dict")
        for blk in d["blocks"]:
            if blk.get("type") != 0:
                continue
            for line in blk["lines"]:
                for sp in line["spans"]:
                    t = sp["text"].strip()
                    if not t:
                        continue
                    if sp["size"] > 14:  # 排除标题(48)/问句(19)/页码(15)
                        continue
                    if t.isdigit():
                        continue
                    # 仅允许：字母开头，含字母/空格/连字符/撇号（排除括号、数字碎片）
                    if not re.fullmatch(r"[A-Za-z][A-Za-z'\-!?. ]*", t):
                        continue
                    # 去掉末尾标点（"buzz!"→"buzz"、"hoot-"→"hoot"），保留内部连字符
                    t2 = t.rstrip("!?.- ").strip()
                    if len(t2) < 2:
                        continue
                    low = t2.lower()
                    if low in seen:
                        continue
                    seen.add(low)
                    words.append(t2)
    return words


def extract_story_sentences(doc, start, end):
    """故事页：取 size 17-23 的叙述 span，按空格拼接 → 按句切分。"""
    spans = []
    for pno in range(start - 1, end):
        page = doc[pno]
        d = page.get_text("dict")
        for blk in d["blocks"]:
            if blk.get("type") != 0:
                continue
            for line in blk["lines"]:
                for sp in line["spans"]:
                    if 17 <= sp["size"] <= 23:
                        t = sp["text"]
                        if t.strip():
                            spans.append(t)
    # 用空格拼接（PDF 叙述是逐词 span，需补空格）
    text = " ".join(spans)
    # 修正空格与标点：把 " ." -> "." 等
    text = re.sub(r'\s+', ' ', text)
    for _ in range(2):
        text = text.replace(" .", ".").replace(" ,", ",").replace(" !", "!").replace(" ?", "?")
        text = text.replace(" - ", "-")
    # 按句号/感叹号/问号切分
    parts = re.split(r'(?<=[.!?])\s+', text)
    sentences = []
    for p in parts:
        p = p.strip()
        if len(p) < 3:
            continue
        if not re.search(r'[A-Za-z]', p):
            continue
        # 丢弃「过半是数字」的碎片（页码、数字标注）
        digits = sum(1 for c in p if c.isdigit())
        if digits > len(p) * 0.5:
            continue
        # 丢弃「逐字母 span」拼接出的伪句（如 "H e r t e a c h e r ..."）
        toks = p.split()
        if len(toks) >= 8 and sum(1 for tk in toks if len(tk) == 1) / len(toks) > 0.5:
            continue
        # 去掉末尾残留的纯数字尾巴（如 "Bye-bye 12 345"）
        p = re.sub(r'\s+\d[\d\s]*$', '', p).strip()
        if len(p) >= 3:
            sentences.append(p)
    return sentences


def translate_batch(texts):
    """批量翻译 EN→ZH。用 MyMemory（国内可访问）换行符分块，短超时 + 进度打印。

    每块用换行符连接成一段文本，一次请求翻译；返回结果按块拆分。
    若块结果行数不匹配则该块回退逐条翻译。带 de= 邮箱提升到 50000 字符/天。
    """
    import urllib.parse
    import urllib.request

    ENDPOINT = "https://api.mymemory.translated.net/get"
    DE = "elk-learning-app@example.com"
    out = [""] * len(texts)
    # 单词短 → 大块；句子长 → 小块（GET q 参数 < 500 字节）
    max_chars = sum(len(t) for t in texts)
    CHUNK = 40 if max_chars / max(len(texts), 1) < 12 else 6

    def _mm(q: str) -> str:
        url = ENDPOINT + "?" + urllib.parse.urlencode(
            {"q": q, "langpair": "en|zh-CN", "de": DE}
        )
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return (data.get("responseData") or {}).get("translatedText", "") or ""

    for i in range(0, len(texts), CHUNK):
        chunk = texts[i:i + CHUNK]
        joined = "\n".join(chunk)
        try:
            res = _mm(joined)
            lines = res.split("\n")
            if len(lines) == len(chunk):
                for j, ln in enumerate(lines):
                    out[i + j] = ln.strip()
                sys.stdout.write(f"  translated {i + len(chunk)}/{len(texts)} (chunk)\n")
                sys.stdout.flush()
                time.sleep(0.15)
                continue
        except Exception as e:
            sys.stdout.write(f"  chunk {i} batch failed ({e}); per-item fallback\n")
            sys.stdout.flush()
        # 回退：逐条
        for j, t in enumerate(chunk):
            try:
                out[i + j] = _mm(t).strip()
            except Exception:
                out[i + j] = ""
            time.sleep(0.1)
        sys.stdout.write(f"  translated {i + len(chunk)}/{len(texts)} (per-item)\n")
        sys.stdout.flush()
        time.sleep(0.2)
    return out


def level_for(word):
    n = len(word.replace(" ", ""))
    if n <= 4:
        return 1
    if n <= 6:
        return 2
    return 3


def slugify(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().replace("'", "")).strip('-')


def main():
    doc = pymupdf.open(str(PDF_PATH))
    toc = parse_toc(doc)
    print(f"TOC 解析：{len(toc)} 项")

    # 分类 → 单词
    all_words = []
    for name, start, end, kind in toc:
        if kind != "category":
            continue
        key = CATEGORY_KEY.get(name)
        if not key:
            print(f"  [WARN] unmapped category: {name}")
            continue
        ws = extract_category_words(doc, start, end)
        print(f"  [{key}] {name}: {len(ws)} 词")
        for w in ws:
            all_words.append({
                "word": w,
                "translation": "",  # 待翻译
                "phonetic": "",
                "category": key,
                "level": level_for(w),
                "example": "",
                "emoji": EMOJI.get(w.lower(), ""),
            })

    # 故事 → 绘本页
    all_books = []
    story_sentences = []  # (book_idx, [sentences])
    for name, start, end, kind in toc:
        if kind != "story":
            continue
        slug, lvl = STORY_META.get(name, (slugify(name), 1))
        sents = extract_story_sentences(doc, start, end)
        print(f"  [story] {name}: {len(sents)} 句")
        book = {
            "title": name,
            "slug": slug,
            "description": "",
            "level": lvl,
            "pages": [{"text": s, "translation": ""} for s in sents],
        }
        all_books.append(book)
        story_sentences.append((book, sents))

    # 翻译单词
    print(f"\n翻译 {len(all_words)} 个单词...")
    word_texts = [w["word"] for w in all_words]
    word_trans = translate_batch(word_texts)
    for w, t in zip(all_words, word_trans):
        w["translation"] = t or w["word"]

    # 人工校正（覆盖 MyMemory 的漏译/误译）+ 重试剩余漏译
    for w in all_words:
        low = w["word"].lower()
        if low in TRANSLATION_OVERRIDE:
            w["translation"] = TRANSLATION_OVERRIDE[low]
    miss_idx = [i for i, w in enumerate(all_words)
                if not w["translation"] or w["translation"].lower() == w["word"].lower()]
    for i in miss_idx:
        try:
            from_scratch = translate_batch([all_words[i]["word"]])
            if from_scratch[0] and from_scratch[0].lower() != all_words[i]["word"].lower():
                all_words[i]["translation"] = from_scratch[0]
        except Exception:
            pass
    remaining = sum(1 for w in all_words
                    if not w["translation"] or w["translation"].lower() == w["word"].lower())
    print(f"  漏译剩余 {remaining}/{len(all_words)}")

    # 翻译故事句
    print(f"翻译 {sum(len(b['pages']) for b in all_books)} 个绘本句...")
    sent_texts = []
    sent_refs = []
    for bi, (book, sents) in enumerate(story_sentences):
        for pi, s in enumerate(sents):
            sent_texts.append(s)
            sent_refs.append((bi, pi))
    sent_trans = translate_batch(sent_texts)
    for (bi, pi), t in zip(sent_refs, sent_trans):
        all_books[bi]["pages"][pi]["translation"] = t or all_books[bi]["pages"][pi]["text"]

    # 故事描述 = 故事标题翻译
    title_trans = translate_batch([b["title"] for b in all_books])
    for b, t in zip(all_books, title_trans):
        b["description"] = t or b["title"]

    # 写 JSON
    data = {
        "words": all_words,
        "books": all_books,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n[OK] wrote {OUT_JSON}  ({len(all_words)} words, {len(all_books)} books)")

    # 写 TS
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)
    ts = []
    ts.append("// 自动生成：DK1000UsefulWords 提取数据（单词+绘本+emoji）。勿手改。\n")
    ts.append("import type { Word, Book } from '@/types'\n\n")
    # DK_WORDS
    ts.append("export const DK_WORDS: Word[] = [\n")
    for i, w in enumerate(all_words):
        idv = f"'dk{i+1}'"
        audio = f"mock://{slugify(w['word'])}"
        ts.append(
            f"  {{ id: {idv}, word: {js(w['word'])}, translation: {js(w['translation'])}, "
            f"phonetic: {js(w['phonetic'])}, audioUrl: '{audio}', imageUrl: '', "
            f"category: '{w['category']}', level: {w['level']} }},\n"
        )
    ts.append("]\n\n")
    # DK_BOOKS
    ts.append("export const DK_BOOKS: Book[] = [\n")
    for bi, b in enumerate(all_books):
        ts.append("  {\n")
        ts.append(f"    id: 'dkb{bi+1}', title: {js(b['title'])}, coverUrl: '', level: {b['level']}, ")
        ts.append(f"description: {js(b['description'])}, totalPages: {len(b['pages'])},\n")
        ts.append("    pages: [\n")
        for pi, p in enumerate(b["pages"]):
            ts.append(
                f"      {{ id: 'dkb{bi+1}p{pi+1}', pageNumber: {pi+1}, imageUrl: '', "
                f"text: {js(p['text'])}, audioUrl: {js('mock://' + p['text'])}, "
                f"translation: {js(p['translation'])} }},\n"
            )
        ts.append("    ],\n  },\n")
    ts.append("]\n\n")
    # DK_WORD_EMOJI（去重：同一 key 只输出一次，避免 TS1117 重复属性）
    ts.append("export const DK_WORD_EMOJI: Record<string, string> = {\n")
    seen_emoji = set()
    for w in all_words:
        if w["emoji"]:
            key = w["word"].lower()
            if key in seen_emoji:
                continue
            seen_emoji.add(key)
            ts.append(f"  {js(key)}: {js(w['emoji'])},\n")
    ts.append("}\n")
    OUT_TS.write_text("".join(ts), encoding="utf-8")
    print(f"[OK] wrote {OUT_TS}")


def js(s):
    """JS 字符串字面量转义。"""
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n") + "'"


if __name__ == "__main__":
    main()
