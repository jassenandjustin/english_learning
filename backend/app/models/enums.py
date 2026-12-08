"""业务枚举常量。

数据表结构由 prisma/schema.prisma 管理（Prisma ORM），
此处集中定义代码中使用的枚举值，保持与 schema 中的字符串一致。
"""

# 任务项类型
TASK_ITEM_TYPE_WORD_LISTEN = "word_listen"
TASK_ITEM_TYPE_BOOK_READ = "book_read"
TASK_ITEM_TYPE_SPEAKING = "speaking"
TASK_ITEM_TYPE_EXERCISE = "exercise"

# 任务项状态
TASK_STATUS_PENDING = "pending"
TASK_STATUS_IN_PROGRESS = "in_progress"
TASK_STATUS_COMPLETED = "completed"

# 分级测试题型
QUESTION_TYPE_LETTER = "letter_recognition"
QUESTION_TYPE_LISTENING = "word_listening"
QUESTION_TYPE_SPEAKING = "speaking"

# 跟读打分等级
SPEECH_LEVEL_EXCELLENT = "excellent"
SPEECH_LEVEL_GOOD = "good"
SPEECH_LEVEL_TRY_AGAIN = "try_again"

# 单词主题分类
WORD_CATEGORIES = ["animals", "colors", "food", "body", "family", "numbers", "shapes", "clothes"]
