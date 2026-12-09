"""种子数据脚本：初始化等级、词库、绘本。

运行方式：
    cd backend
    prisma db push       # 创建/同步表结构
    python -m seeds.seed # 写入种子数据
"""
import asyncio
import json
import re
from pathlib import Path

from prisma import Prisma

# ============ 等级配置 ============
LEVELS = [
    {"levelId": 1, "name": "启蒙星", "description": "字母与基础单词", "minAge": 3, "maxAge": 5},
    {"levelId": 2, "name": "成长星", "description": "自然拼读与简单句", "minAge": 5, "maxAge": 7},
    {"levelId": 3, "name": "超人星", "description": "绘本阅读与跟读", "minAge": 7, "maxAge": 8},
]

# ============ 单词库 (8 分类 × 3 等级, 共 141 词) ============
# (word, translation, phonetic, category, level, example)
WORDS = [
    # ─── Level 1 · 动物 (10) ───
    ("Cat", "猫", "/kæt/", "animals", 1, "I have a cat."),
    ("Dog", "狗", "/dɒɡ/", "animals", 1, "The dog is big."),
    ("Pig", "猪", "/pɪɡ/", "animals", 1, "A pink pig."),
    ("Bird", "鸟", "/bɜːrd/", "animals", 1, "A little bird."),
    ("Fish", "鱼", "/fɪʃ/", "animals", 1, "I see a fish."),
    ("Duck", "鸭子", "/dʌk/", "animals", 1, "A yellow duck."),
    ("Cow", "牛", "/kaʊ/", "animals", 1, "A big cow."),
    ("Hen", "母鸡", "/hɛn/", "animals", 1, "The hen is here."),
    ("Fox", "狐狸", "/fɒks/", "animals", 1, "A red fox."),
    ("Bear", "熊", "/bɛər/", "animals", 1, "A brown bear."),

    # ─── Level 1 · 颜色 (8) ───
    ("Red", "红色", "/rɛd/", "colors", 1, "The apple is red."),
    ("Blue", "蓝色", "/bluː/", "colors", 1, "The sky is blue."),
    ("Yellow", "黄色", "/ˈjɛl.oʊ/", "colors", 1, "The sun is yellow."),
    ("Green", "绿色", "/ɡriːn/", "colors", 1, "The grass is green."),
    ("Pink", "粉色", "/pɪŋk/", "colors", 1, "A pink flower."),
    ("Black", "黑色", "/blæk/", "colors", 1, "A black cat."),
    ("White", "白色", "/waɪt/", "colors", 1, "White clouds."),
    ("Purple", "紫色", "/ˈpɜːrp.əl/", "colors", 1, "A purple flower."),

    # ─── Level 1 · 食物 (10) ───
    ("Apple", "苹果", "/ˈæp.əl/", "food", 1, "I eat an apple."),
    ("Banana", "香蕉", "/bəˈnɑː.nə/", "food", 1, "A yellow banana."),
    ("Cake", "蛋糕", "/keɪk/", "food", 1, "A birthday cake."),
    ("Milk", "牛奶", "/mɪlk/", "food", 1, "I drink milk."),
    ("Egg", "鸡蛋", "/ɛɡ/", "food", 1, "A white egg."),
    ("Bread", "面包", "/brɛd/", "food", 1, "I like bread."),
    ("Rice", "米饭", "/raɪs/", "food", 1, "I eat rice."),
    ("Cookie", "饼干", "/ˈkʊk.i/", "food", 1, "A sweet cookie."),
    ("Pear", "梨", "/pɛər/", "food", 1, "I eat a pear."),
    ("Strawberry", "草莓", "/ˈstrɔːˌbɛr.i/", "food", 1, "A red strawberry."),

    # ─── Level 1 · 身体 (8) ───
    ("Eye", "眼睛", "/aɪ/", "body", 1, "I have two eyes."),
    ("Nose", "鼻子", "/noʊz/", "body", 1, "Touch your nose."),
    ("Hand", "手", "/hænd/", "body", 1, "Wave your hand."),
    ("Ear", "耳朵", "/ɪər/", "body", 1, "I have two ears."),
    ("Mouth", "嘴巴", "/maʊθ/", "body", 1, "Open your mouth."),
    ("Foot", "脚", "/fʊt/", "body", 1, "I have two feet."),
    ("Head", "头", "/hɛd/", "body", 1, "Touch your head."),
    ("Face", "脸", "/feɪs/", "body", 1, "Wash your face."),

    # ─── Level 1 · 家人 (7) ───
    ("Mom", "妈妈", "/mɒm/", "family", 1, "This is my mom."),
    ("Dad", "爸爸", "/dæd/", "family", 1, "This is my dad."),
    ("Baby", "宝宝", "/ˈbeɪ.bi/", "family", 1, "A cute baby."),
    ("Sister", "姐姐/妹妹", "/ˈsɪs.tər/", "family", 1, "My little sister."),
    ("Brother", "哥哥/弟弟", "/ˈbrʌð.ər/", "family", 1, "My big brother."),
    ("Grandma", "奶奶/外婆", "/ˈɡræn.mɑː/", "family", 1, "Grandma is kind."),
    ("Grandpa", "爷爷/外公", "/ˈɡræn.pɑː/", "family", 1, "Grandpa is fun."),

    # ─── Level 1 · 数字 (6: 0-5) ───
    ("Zero", "零", "/ˈzɪər.oʊ/", "numbers", 1, "Zero apples."),
    ("One", "一", "/wʌn/", "numbers", 1, "One apple."),
    ("Two", "二", "/tuː/", "numbers", 1, "Two cats."),
    ("Three", "三", "/θriː/", "numbers", 1, "Three birds."),
    ("Four", "四", "/fɔːr/", "numbers", 1, "Four dogs."),
    ("Five", "五", "/faɪv/", "numbers", 1, "Five fish."),

    # ─── Level 1 · 形状 (5) ───
    ("Circle", "圆形", "/ˈsɜːk.əl/", "shapes", 1, "A yellow circle."),
    ("Square", "正方形", "/skwɛər/", "shapes", 1, "A blue square."),
    ("Star", "星星", "/stɑːr/", "shapes", 1, "A gold star."),
    ("Heart", "心形", "/hɑːrt/", "shapes", 1, "A red heart."),
    ("Triangle", "三角形", "/ˈtraɪˌæŋ.ɡəl/", "shapes", 1, "A yellow triangle."),

    # ─── Level 1 · 衣服 (5) ───
    ("Hat", "帽子", "/hæt/", "clothes", 1, "A red hat."),
    ("Shirt", "衬衫", "/ʃɜːrt/", "clothes", 1, "A blue shirt."),
    ("Shoe", "鞋子", "/ʃuː/", "clothes", 1, "My new shoes."),
    ("Sock", "袜子", "/sɒk/", "clothes", 1, "A white sock."),
    ("Shorts", "短裤", "/ʃɔːrts/", "clothes", 1, "Blue shorts."),

    # ─── Level 2 · 动物 (10) ───
    ("Elephant", "大象", "/ˈɛl.ɪ.fənt/", "animals", 2, "The elephant is big."),
    ("Lion", "狮子", "/ˈlaɪ.ən/", "animals", 2, "A lion can roar."),
    ("Tiger", "老虎", "/ˈtaɪ.ɡər/", "animals", 2, "An orange tiger."),
    ("Monkey", "猴子", "/ˈmʌŋ.ki/", "animals", 2, "A monkey can climb."),
    ("Rabbit", "兔子", "/ˈræb.ɪt/", "animals", 2, "A white rabbit."),
    ("Frog", "青蛙", "/frɒɡ/", "animals", 2, "A green frog jumps."),
    ("Snake", "蛇", "/sneɪk/", "animals", 2, "A long snake."),
    ("Horse", "马", "/hɔːrs/", "animals", 2, "A fast horse."),
    ("Sheep", "绵羊", "/ʃiːp/", "animals", 2, "A white sheep."),
    ("Goat", "山羊", "/ɡoʊt/", "animals", 2, "A black goat."),

    # ─── Level 2 · 颜色 (2) ───
    ("Silver", "银色", "/ˈsɪlv.ər/", "colors", 2, "A silver star."),
    ("Gold", "金色", "/ɡoʊld/", "colors", 2, "A gold star shines."),

    # ─── Level 2 · 食物 (8) ───
    ("Orange", "橙子", "/ˈɒr.ɪndʒ/", "food", 2, "An orange is sweet."),
    ("Grape", "葡萄", "/ɡreɪp/", "food", 2, "Purple grapes."),
    ("Watermelon", "西瓜", "/ˈwɔː.tərˌmɛl.ən/", "food", 2, "A big watermelon."),
    ("Cheese", "奶酪", "/tʃiːz/", "food", 2, "I like cheese."),
    ("Soup", "汤", "/suːp/", "food", 2, "Hot soup is good."),
    ("Candy", "糖果", "/ˈkænd.i/", "food", 2, "A sweet candy."),
    ("Carrot", "胡萝卜", "/ˈkær.ət/", "food", 2, "An orange carrot."),
    ("Corn", "玉米", "/kɔːrn/", "food", 2, "Yellow corn."),

    # ─── Level 2 · 身体 (7) ───
    ("Leg", "腿", "/lɛɡ/", "body", 2, "I have two legs."),
    ("Finger", "手指", "/ˈfɪŋ.ɡər/", "body", 2, "Five fingers."),
    ("Tooth", "牙齿", "/tuːθ/", "body", 2, "A white tooth."),
    ("Knee", "膝盖", "/niː/", "body", 2, "Bend your knee."),
    ("Arm", "手臂", "/ɑːrm/", "body", 2, "Raise your arm."),
    ("Neck", "脖子", "/nɛk/", "body", 2, "My neck is short."),
    ("Elbow", "手肘", "/ˈɛl.boʊ/", "body", 2, "Bend your elbow."),

    # ─── Level 2 · 家人 (5) ───
    ("Uncle", "叔叔", "/ˈʌŋ.kəl/", "family", 2, "My uncle is tall."),
    ("Aunt", "阿姨", "/ænt/", "family", 2, "My aunt is nice."),
    ("Cousin", "表亲", "/ˈkʌz.ən/", "family", 2, "My cousin can play."),
    ("Family", "家庭", "/ˈfæm.əl.i/", "family", 2, "I love my family."),
    ("Parents", "父母", "/ˈpɛr.ənts/", "family", 2, "I love my parents."),

    # ─── Level 2 · 数字 (5: 6-10) ───
    ("Six", "六", "/sɪks/", "numbers", 2, "Six ducks swim."),
    ("Seven", "七", "/ˈsɛv.ən/", "numbers", 2, "Seven birds fly."),
    ("Eight", "八", "/eɪt/", "numbers", 2, "Eight fish swim."),
    ("Nine", "九", "/naɪn/", "numbers", 2, "Nine apples."),
    ("Ten", "十", "/tɛn/", "numbers", 2, "Ten fingers."),

    # ─── Level 2 · 形状 (5) ───
    ("Oval", "椭圆形", "/ˈoʊ.vəl/", "shapes", 2, "An egg is an oval."),
    ("Diamond", "菱形", "/ˈdaɪ.mənd/", "shapes", 2, "A blue diamond."),
    ("Rectangle", "长方形", "/ˈrɛkˌtæŋ.ɡəl/", "shapes", 2, "A door is a rectangle."),
    ("Cone", "圆锥", "/koʊn/", "shapes", 2, "An ice cream cone."),
    ("Cube", "立方体", "/kjuːb/", "shapes", 2, "A blue cube."),

    # ─── Level 2 · 衣服 (6) ───
    ("Dress", "裙子", "/drɛs/", "clothes", 2, "A pink dress."),
    ("Pants", "裤子", "/pænts/", "clothes", 2, "Blue pants."),
    ("Cap", "鸭舌帽", "/kæp/", "clothes", 2, "A red cap."),
    ("Scarf", "围巾", "/skɑːrf/", "clothes", 2, "A warm scarf."),
    ("Skirt", "短裙", "/skɜːrt/", "clothes", 2, "A pink skirt."),
    ("T-shirt", "T恤", "/ˈtiːˌʃɜːrt/", "clothes", 2, "A red t-shirt."),

    # ─── Level 3 · 动物 (9) ───
    ("Kangaroo", "袋鼠", "/ˌkæŋ.ɡəˈruː/", "animals", 3, "A kangaroo can jump."),
    ("Penguin", "企鹅", "/ˈpɛŋ.ɡwɪn/", "animals", 3, "A penguin can swim."),
    ("Giraffe", "长颈鹿", "/dʒəˈræf/", "animals", 3, "A giraffe is tall."),
    ("Dolphin", "海豚", "/ˈdɒl.fɪn/", "animals", 3, "A dolphin is smart."),
    ("Butterfly", "蝴蝶", "/ˈbʌt.ər.flaɪ/", "animals", 3, "A butterfly can fly."),
    ("Spider", "蜘蛛", "/ˈspaɪ.dər/", "animals", 3, "A spider makes webs."),
    ("Dinosaur", "恐龙", "/ˈdaɪ.nə.sɔːr/", "animals", 3, "A big dinosaur."),
    ("Deer", "鹿", "/dɪər/", "animals", 3, "A brown deer."),
    ("Owl", "猫头鹰", "/aʊl/", "animals", 3, "The owl is wise."),

    # ─── Level 3 · 颜色 (2) ───
    ("Gray", "灰色", "/ɡreɪ/", "colors", 3, "An elephant is gray."),
    ("Brown", "棕色", "/braʊn/", "colors", 3, "A bear is brown."),

    # ─── Level 3 · 食物 (8) ───
    ("Sandwich", "三明治", "/ˈsænd.wɪtʃ/", "food", 3, "I eat a sandwich."),
    ("Hamburger", "汉堡包", "/ˈhæmˌbɜːr.ɡər/", "food", 3, "A big hamburger."),
    ("Ice cream", "冰淇淋", "/aɪs kriːm/", "food", 3, "I love ice cream."),
    ("Juice", "果汁", "/dʒuːs/", "food", 3, "Orange juice is sweet."),
    ("Tea", "茶", "/tiː/", "food", 3, "Hot tea is warm."),
    ("Noodle", "面条", "/ˈnuːd.əl/", "food", 3, "I eat long noodles."),
    ("Tomato", "番茄", "/təˈmeɪ.toʊ/", "food", 3, "A red tomato."),
    ("Chocolate", "巧克力", "/ˈtʃɒk.lət/", "food", 3, "I love chocolate."),

    # ─── Level 3 · 身体 (6) ───
    ("Shoulder", "肩膀", "/ˈʃoʊl.dər/", "body", 3, "Shrug your shoulders."),
    ("Hair", "头发", "/hɛər/", "body", 3, "I have black hair."),
    ("Tongue", "舌头", "/tʌŋ/", "body", 3, "Stick out your tongue."),
    ("Stomach", "肚子", "/ˈstʌm.ək/", "body", 3, "My stomach is full."),
    ("Thumb", "大拇指", "/θʌm/", "body", 3, "Show me your thumb."),
    ("Nail", "指甲", "/neɪl/", "body", 3, "Cut your nails."),

    # ─── Level 3 · 家人 (2) ───
    ("Niece", "侄女", "/niːs/", "family", 3, "My niece is little."),
    ("Nephew", "侄子", "/ˈnɛf.juː/", "family", 3, "My nephew is fun."),

    # ─── Level 3 · 形状 (2) ───
    ("Sphere", "球体", "/sfɪər/", "shapes", 3, "A ball is a sphere."),
    ("Cylinder", "圆柱体", "/ˈsɪl.ɪn.dər/", "shapes", 3, "A can is a cylinder."),

    # ─── Level 3 · 衣服 (5) ───
    ("Jacket", "夹克", "/ˈdʒæk.ɪt/", "clothes", 3, "A warm jacket."),
    ("Gloves", "手套", "/ɡlʌvz/", "clothes", 3, "Red gloves are warm."),
    ("Boots", "靴子", "/buːts/", "clothes", 3, "Rain boots are blue."),
    ("Tie", "领带", "/taɪ/", "clothes", 3, "A blue tie."),
    ("Belt", "腰带", "/bɛlt/", "clothes", 3, "A black belt."),
]


def _word_data(word, trans, phon, category, level, example):
    return {
        "word": word,
        "translation": trans,
        "phonetic": phon,
        "audioUrl": f"mock://{word.lower()}",
        "imageUrl": f"/assets/images/{word.lower()}.svg",
        "category": category,
        "exampleText": example,
        "levelId": level,
    }


# ============ 绘本（每页一句话） ============
BOOKS = [
    # ─── Level 1 绘本 ───
    {
        "title": "My Family",
        "description": "认识我的家人",
        "levelId": 1,
        "pages": [
            ("This is my mom.", "这是我的妈妈。"),
            ("This is my dad.", "这是我的爸爸。"),
            ("This is my sister.", "这是我的姐姐。"),
            ("This is my brother.", "这是我的哥哥。"),
            ("I love my family!", "我爱我的家人！"),
        ],
    },
    {
        "title": "Farm Animals",
        "description": "认识农场的动物朋友",
        "levelId": 1,
        "pages": [
            ("I see a cat.", "我看见一只猫。"),
            ("I see a dog.", "我看见一只狗。"),
            ("I see a pig.", "我看见一只猪。"),
            ("I see a cow.", "我看见一头牛。"),
            ("I love animals!", "我爱动物！"),
        ],
    },
    {
        "title": "Colors All Around",
        "description": "认识五彩缤纷的颜色",
        "levelId": 1,
        "pages": [
            ("The apple is red.", "苹果是红色的。"),
            ("The sky is blue.", "天空是蓝色的。"),
            ("The sun is yellow.", "太阳是黄色的。"),
            ("The grass is green.", "小草是绿色的。"),
            ("Colors are beautiful!", "颜色真美丽！"),
        ],
    },
    {
        "title": "My Body",
        "description": "认识我的身体",
        "levelId": 1,
        "pages": [
            ("I have two eyes.", "我有两只眼睛。"),
            ("I have one nose.", "我有一个鼻子。"),
            ("I have two ears.", "我有两只耳朵。"),
            ("I have two hands.", "我有两只手。"),
            ("I have two feet.", "我有两只脚。"),
            ("This is me!", "这就是我！"),
        ],
    },
    {
        "title": "Count to Five",
        "description": "一起数到五",
        "levelId": 1,
        "pages": [
            ("One little cat.", "一只小猫。"),
            ("Two big dogs.", "两只大狗。"),
            ("Three yellow birds.", "三只黄色的鸟。"),
            ("Four pink pigs.", "四只粉色的猪。"),
            ("Five happy fish.", "五条快乐的鱼。"),
            ("I can count!", "我会数数啦！"),
        ],
    },
    {
        "title": "Yummy Food",
        "description": "好吃的食物",
        "levelId": 1,
        "pages": [
            ("I eat an apple.", "我吃一个苹果。"),
            ("I drink milk.", "我喝牛奶。"),
            ("I like bread.", "我喜欢面包。"),
            ("I eat a banana.", "我吃一根香蕉。"),
            ("Yummy, yummy!", "真好吃，真好吃！"),
        ],
    },
    {
        "title": "My Day",
        "description": "我的一天",
        "levelId": 1,
        "pages": [
            ("I wake up.", "我起床了。"),
            ("I eat breakfast.", "我吃早饭。"),
            ("I go to school.", "我去上学。"),
            ("I play with friends.", "我和朋友玩。"),
            ("I go to sleep.", "我去睡觉了。"),
        ],
    },
    {
        "title": "Animal Sounds",
        "description": "动物怎么叫",
        "levelId": 1,
        "pages": [
            ("The cat says meow.", "猫咪喵喵叫。"),
            ("The dog says woof.", "狗狗汪汪叫。"),
            ("The duck says quack.", "鸭子嘎嘎叫。"),
            ("The cow says moo.", "牛牛哞哞叫。"),
            ("The pig says oink.", "猪猪哼哼叫。"),
        ],
    },

    # ─── Level 2 绘本 ───
    {
        "title": "At the Zoo",
        "description": "在动物园",
        "levelId": 2,
        "pages": [
            ("I see a big elephant.", "我看见一头大象。"),
            ("I see a fast tiger.", "我看见一只快老虎。"),
            ("I see a tall giraffe.", "我看见一只高高的长颈鹿。"),
            ("I see a funny monkey.", "我看见一只有趣的猴子。"),
            ("I see a cute rabbit.", "我看见一只可爱的兔子。"),
            ("The zoo is fun!", "动物园真好玩！"),
        ],
    },
    {
        "title": "I Can See",
        "description": "我能看见什么",
        "levelId": 2,
        "pages": [
            ("I see a red circle.", "我看见一个红色的圆。"),
            ("I see a blue square.", "我看见一个蓝色的正方形。"),
            ("I see a yellow star.", "我看见一颗黄色的星星。"),
            ("I see a green heart.", "我看见一颗绿色的心。"),
            ("I can see shapes!", "我能看见各种形状！"),
        ],
    },
    {
        "title": "My Clothes",
        "description": "穿什么衣服",
        "levelId": 2,
        "pages": [
            ("I put on my shirt.", "我穿上衬衫。"),
            ("I put on my pants.", "我穿上裤子。"),
            ("I put on my socks.", "我穿上袜子。"),
            ("I put on my shoes.", "我穿上鞋子。"),
            ("I put on my cap.", "我戴上帽子。"),
            ("I am ready!", "我准备好啦！"),
        ],
    },
    {
        "title": "Big and Small",
        "description": "大和小",
        "levelId": 2,
        "pages": [
            ("The elephant is big.", "大象很大。"),
            ("The rabbit is small.", "兔子很小。"),
            ("The cow is big.", "牛很大。"),
            ("The frog is small.", "青蛙很小。"),
            ("Big and small animals!", "有大大小小的动物！"),
        ],
    },

    # ─── Level 3 绘本 ───
    {
        "title": "Weather Today",
        "description": "今天的天气",
        "levelId": 3,
        "pages": [
            ("Today is sunny.", "今天是晴天。"),
            ("Today is rainy.", "今天是雨天。"),
            ("Today is windy.", "今天刮风。"),
            ("Today is snowy.", "今天下雪。"),
            ("Today is cloudy.", "今天多云。"),
            ("I like every day!", "我喜欢每一天！"),
        ],
    },
    {
        "title": "My Hobbies",
        "description": "我的爱好",
        "levelId": 3,
        "pages": [
            ("I like to read books.", "我喜欢读书。"),
            ("I like to draw pictures.", "我喜欢画画。"),
            ("I like to sing songs.", "我喜欢唱歌。"),
            ("I like to play games.", "我喜欢玩游戏。"),
            ("I like to run fast.", "我喜欢快跑。"),
            ("I have many hobbies!", "我有很多爱好！"),
        ],
    },
    {
        "title": "Food I Like",
        "description": "我喜欢的食物",
        "levelId": 3,
        "pages": [
            ("I like to eat sandwiches.", "我喜欢吃三明治。"),
            ("I like to eat hamburgers.", "我喜欢吃汉堡包。"),
            ("I like to drink juice.", "我喜欢喝果汁。"),
            ("I like to eat ice cream.", "我喜欢吃冰淇淋。"),
            ("I like to eat noodles.", "我喜欢吃面条。"),
            ("Food makes me happy!", "食物让我开心！"),
        ],
    },
]


def _load_dk_data():
    """读取 DK 提取数据（单词+绘本）。文件不存在则返回空集。

    DK 原始数据里同一 (word, level) 会重复出现（同一页/跨页重复提取），
    而 Word 表有 @@unique([word, levelId])，直接 create 会抛唯一约束错误、
    导致整个种子脚本中断（后面的单元单词与单元绘本都写不进去）。
    这里按 (word.lower(), level) 去重，保留首次出现的记录。
    """
    p = Path(__file__).resolve().parent / "dk_data.json"
    if not p.exists():
        return {"words": [], "books": []}
    raw = json.loads(p.read_text(encoding="utf-8"))
    seen: set[tuple[str, int]] = set()
    words = []
    for w in raw.get("words", []):
        key = (w["word"].strip().lower(), int(w["level"]))
        if key in seen:
            continue
        seen.add(key)
        words.append(w)
    return {"words": words, "books": raw.get("books", [])}


def _load_units():
    """读取单元种子数据（seeds/units/unit{N}.json），按单元号排序。"""
    units_dir = Path(__file__).resolve().parent / "units"
    if not units_dir.exists():
        return []
    units = []
    for p in sorted(units_dir.glob("unit*.json")):
        units.append(json.loads(p.read_text(encoding="utf-8")))
    return sorted(units, key=lambda u: u.get("number", 0))


async def seed():
    db = Prisma()
    await db.connect()
    print("🌱 开始写入种子数据...")

    # 等级
    for level in LEVELS:
        await db.level.upsert(
            where={"levelId": level["levelId"]},
            data={"create": level, "update": level},
        )
    print(f"  ✓ 等级 ×{len(LEVELS)}")

    # 单词：先清除旧记录（重新分类时 level 可能变化），再重新创建。
    # Word 有 @@unique([word, levelId])，而基础词表与 DK 词表存在同词同级
    # （如 Cat/cat、Eye/eye），直接 create 会抛唯一约束错误并中断整个脚本
    # → 必须先按 (word.lower(), level) 去重。基础词表优先。
    await db.reviewword.delete_many()
    await db.word.delete_many()

    seen_keys: set[tuple[str, int]] = set()

    def _key(word: str, level: int) -> tuple[str, int]:
        return (word.strip().lower(), int(level))

    created_words = 0
    skipped_words = 0
    for w in WORDS:
        data = _word_data(*w)
        k = _key(data["word"], data["levelId"])
        if k in seen_keys:
            skipped_words += 1
            continue
        seen_keys.add(k)
        await db.word.create(data=data)
        created_words += 1
    # 追加 DK 单词（emoji 图标，imageUrl 留空；audioUrl mock:// 由 download_audio 替换）
    dk = _load_dk_data()
    for w in dk["words"]:
        k = _key(w["word"], w["level"])
        if k in seen_keys:
            skipped_words += 1
            continue
        seen_keys.add(k)
        await db.word.create(data={
            "word": w["word"],
            "translation": w["translation"],
            "phonetic": w.get("phonetic", ""),
            "audioUrl": f"mock://{w['word'].lower().replace(' ', '-')}",
            "imageUrl": "",
            "category": w["category"],
            "exampleText": w.get("example", ""),
            "levelId": w["level"],
        })
        created_words += 1
    print(f"  ✓ 单词 ×{created_words}（含 DK，去重跳过 {skipped_words}）")

    # 单元单词：与旧词表大小写不敏感去重（如 eye 与 Eye 视为同一个词）
    units = _load_units()
    unit_word_count = 0
    for unit in units:
        unum = unit["number"]
        for idx, w in enumerate(unit.get("words", []), start=1):
            slug = w["word"].lower().replace(" ", "-")
            data = {
                "translation": w["translation"],
                "imageUrl": f"/assets/images/words/{slug}.svg",
                "unitNumber": unum,
                "isExtension": bool(w.get("isExtension", False)),
                "orderIndex": idx,
                "exampleText": w.get("sentence", ""),
                "exampleTranslation": w.get("sentenceZh", ""),
            }
            existing = await db.word.find_first(where={
                "word": {"equals": w["word"], "mode": "insensitive"},
                "levelId": 1,
            })
            if existing:
                await db.word.update(where={"id": existing.id}, data=data)
            else:
                await db.word.create(data={
                    "word": w["word"],
                    "audioUrl": f"mock://{slug}",
                    "category": unit.get("category", "body"),
                    "levelId": unit.get("levelId", 1),
                    **data,
                })
            unit_word_count += 1
    print(f"  ✓ 单元单词 ×{unit_word_count}（Unit 1-{len(units)}）")

    # 绘本 + 页
    created_books = 0
    created_pages = 0
    for book in BOOKS:
        existing = await db.book.find_first(where={"title": book["title"]})
        if existing:
            continue
        new_book = await db.book.create(
            data={
                "title": book["title"],
                "description": book["description"],
                "coverUrl": f"/assets/images/book-{book['title'].lower().replace(' ', '-')}.svg",
                "levelId": book["levelId"],
            }
        )
        for idx, (text, trans) in enumerate(book["pages"], start=1):
            await db.bookpage.create(
                data={
                    "bookId": new_book.id,
                    "pageNumber": idx,
                    "text": text,
                    "translation": trans,
                    "audioUrl": f"mock://{text}",
                    "imageUrl": f"/assets/images/book-page.svg",
                }
            )
            created_pages += 1
        created_books += 1
    # 追加 DK 绘本（插图走 /api/images，按 {slug}-p*.png glob 并循环复用）
    images_dir = Path(__file__).resolve().parent.parent / "assets" / "images" / "books"
    for b in dk["books"]:
        existing = await db.book.find_first(where={"title": b["title"]})
        if existing:
            continue
        slug = b["slug"]
        page_imgs = sorted((images_dir).glob(f"{slug}-p*.png"),
                           key=lambda x: int(re.search(r'-p(\d+)\.png$', x.name).group(1)))
        cover_url = ""
        if (images_dir / f"{slug}-cover.png").exists():
            cover_url = f"/api/images/books/{slug}-cover.png"
        elif page_imgs:
            cover_url = f"/api/images/books/{page_imgs[0].name}"
        new_book = await db.book.create(data={
            "title": b["title"],
            "description": b["description"],
            "coverUrl": cover_url,
            "levelId": b["level"],
        })
        for idx, p in enumerate(b["pages"], start=1):
            img_url = ""
            if page_imgs:
                chosen = page_imgs[(idx - 1) % len(page_imgs)]
                img_url = f"/api/images/books/{chosen.name}"
            await db.bookpage.create(data={
                "bookId": new_book.id,
                "pageNumber": idx,
                "text": p["text"],
                "translation": p["translation"],
                "audioUrl": f"mock://{p['text']}",
                "imageUrl": img_url,
            })
            created_pages += 1
        created_books += 1
    # 单元绘本：每页配单词插画（/assets/images/words/{slug}.svg）
    # 已存在则同步内容（改过 seed 数据后重跑可生效），避免旧的残缺页留存
    synced_unit_books = 0
    for unit in units:
        unum = unit["number"]
        for b in unit.get("books", []):
            pages = b.get("pages", [])
            first_img = pages[0]["imageWord"] if pages else ""
            book_data = {
                "title": b["title"],
                "description": b.get("description", ""),
                "coverUrl": f"/assets/images/words/{first_img}.svg" if first_img else "",
                "levelId": unit.get("levelId", 1),
                "unitNumber": unum,
            }
            existing = await db.book.find_first(where={"title": b["title"]})
            if existing:
                await db.book.update(where={"id": existing.id}, data=book_data)
                # 清掉旧页后整本重写，保证页数与最新 JSON 一致
                await db.bookpage.delete_many(where={"bookId": existing.id})
                book_id = existing.id
                synced_unit_books += 1
            else:
                new_book = await db.book.create(data=book_data)
                book_id = new_book.id
                created_books += 1
            for idx, p in enumerate(pages, start=1):
                await db.bookpage.create(data={
                    "bookId": book_id,
                    "pageNumber": idx,
                    "text": p["text"],
                    "translation": p["translation"],
                    "audioUrl": f"mock://{p['text']}",
                    "imageUrl": f"/assets/images/words/{p['imageWord']}.svg",
                })
                created_pages += 1
    print(f"  ✓ 绘本 新建 {created_books}（含 DK {len(dk['books'])}）/ 同步单元绘本 {synced_unit_books}，页 ×{created_pages}")

    await db.disconnect()
    print("✅ 种子数据写入完成")


if __name__ == "__main__":
    asyncio.run(seed())
