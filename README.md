# 小星星英语 · 儿童英语启蒙 App（第一阶段）

> 适合 3–8 岁儿童的英语启蒙网页应用。孩子每天完成约 10 分钟学习闭环，家长可在家长端查看学习报告。第一阶段为网页版，前端基于 React 技术栈，后续可较方便地升级为 Android / iOS App。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 前端 | React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui 思路组件 |
| 状态 | Zustand |
| 路由 | React Router v7 |
| 后端 | Python FastAPI |
| 数据库 | PostgreSQL |
| ORM | Prisma (`prisma-client-py`) |
| 缓存 | Redis |
| 文件存储 | 本地目录（第一阶段模拟音频/绘本资源） |
| 语音 | 单词真人发音（Free Dictionary API） + TTS 兜底（字母音/句子） |
| 文件存储 | 本地目录（单词发音 MP3 / 绘本资源） |
| 部署 | 前端 Vercel，后端 Docker |

## 项目结构

```
english_learning/
├── frontend/                 # React 前端
│   ├── src/
│   │   ├── pages/           # 路由页面（login / home / learn / parent …）
│   │   ├── components/      # 通用 UI（Button / ProgressBar / KidLayout）
│   │   ├── features/        # 业务组件（WordCard / TaskCard / RecordButton）
│   │   ├── hooks/           # useAudio / useSessionTimer
│   │   ├── store/           # Zustand：auth / child / task
│   │   ├── api/             # API 调用层（axios 封装）
│   │   ├── types/           # 全局 TS 类型
│   │   └── utils/           # cn / storage / audio / mockData
│   ├── Dockerfile / nginx.conf
│   └── package.json
├── backend/                  # FastAPI 后端
│   ├── app/
│   │   ├── main.py          # FastAPI 入口
│   │   ├── api/             # 路由 + 依赖
│   │   ├── models/          # 枚举常量
│   │   ├── schemas/         # Pydantic 请求/响应
│   │   ├── services/        # 业务逻辑
│   │   ├── core/            # config / security / cache
│   │   └── db/              # Prisma 客户端
│   ├── prisma/schema.prisma # 数据模型
│   ├── seeds/seed.py        # 等级 / 词库 / 绘本种子
│   ├── scripts/download_audio.py  # 下载真人单词发音
│   ├── requirements.txt
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## 快速开始

### 方式一：Docker Compose（推荐，一键起全栈）

```bash
# 1. 克隆 / 进入项目目录
cd english_learning

# 2. 复制环境变量（可选，默认值已可跑通）
cp .env.example .env

# 3. 启动全部服务（PostgreSQL + Redis + 后端 + 前端）
docker compose up --build

# 4. 后端首次启动会自动：等待 PG 就绪 → prisma db push → 写入种子数据 → 下载真人发音
```

> 后端启动时会自动从 Free Dictionary API 下载真人单词发音（首次约 2 分钟，后续启动跳过已下载的文件）。若容器无网络则跳过，使用浏览器 TTS 兜底。

启动后访问：

| 服务 | 地址 |
| --- | --- |
| 前端 | http://localhost:3000 |
| 后端 API | http://localhost:8000 |
| API 文档（Swagger） | http://localhost:8000/docs |
| 前端演示账号 | `demo@example.com` / `123456` |

### 方式二：本地开发（前后端分别运行）

#### 1. 启动 PostgreSQL 与 Redis

```bash
docker compose up -d postgres redis
```

#### 2. 启动后端

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
prisma generate
prisma db push --accept-data-loss
python -m seeds.seed        # 写入等级/词库/绘本
python -m scripts.download_audio   # 下载真人单词发音（可选，约2分钟）
uvicorn app.main:app --reload --port 8000
```

后端运行在 http://localhost:8000 ，API 文档见 `/docs`。

#### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:3000 ，通过 Vite 代理把 `/api` 转发到 `http://localhost:8000`。

> 前端在「无后端」时仍可运行：所有 API 层都有 Mock 兜底，登录用演示账号即可体验全部页面。

## 核心功能（第一阶段）

1. **用户系统**：家长注册/登录、创建孩子档案、多孩子切换、昵称/年龄/头像/等级。
2. **分级测试**：字母识别 + 单词听力选择 + 跟读，按结果分配 Level 1/2/3 并写入档案。
3. **每日任务**：每天生成 10 分钟学习闭环（听单词 + 看绘本 + 跟读 + 互动练习），完成获星、进度可保存。
4. **学习内容**：A–Z 字母卡片与发音、CVC 自然拼读、主题单词库、绘本点读（4–8 页）、录音跟读 + Mock 评分。
5. **家长端**：今日学习时长/掌握单词/跟读次数/复习词表、每日时长上限、孩子切换。
6. **儿童友好界面**：大按钮、少文字、高对比度、简单图标、无复杂菜单/外部链接/广告。

## 后端 API 概览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/register` | 家长注册 |
| POST | `/api/auth/login` | 家长登录 |
| GET  | `/api/auth/me` | 获取当前用户 |
| GET  | `/api/children` | 孩子档案列表 |
| POST | `/api/children` | 创建孩子档案 |
| PUT  | `/api/children/{id}` | 更新孩子档案 |
| POST | `/api/assessment/start` | 开始分级测试 |
| POST | `/api/assessment/submit` | 提交分级测试 |
| GET  | `/api/daily-task` | 获取今日任务 |
| POST | `/api/daily-task/complete` | 完成任务项 |
| GET  | `/api/words` | 单词库 |
| GET  | `/api/books` / `/api/books/{id}` | 绘本列表 / 绘本详情 |
| POST | `/api/learning/word-learned` | 记录学到单词 |
| POST | `/api/speech/mock-score` | Mock 跟读评分 |
| GET  | `/api/parent/report` | 家长学习报告 |
| GET/PUT | `/api/parent/settings` | 家长设置 |

> 全部业务接口需 `Authorization: Bearer <token>` 鉴权（`/auth/*` 与公开的词库/绘本除外）。

## 数据模型

`prisma/schema.prisma` 定义 11 张表：`User` / `Child` / `Level` / `Word` / `Book` / `BookPage` / `DailyTask` / `TaskItem` / `LearningRecord` / `ReviewWord` / `AssessmentResult` / `ParentSetting`。

## 真人单词发音系统

单词发音使用**真人录制音频**（非 AI 合成），来源为 [Free Dictionary API](https://dictionaryapi.dev/)（免费、无需 API Key，音频来自 Wiktionary 等公开真人录音）。

### 工作原理

| 场景 | 音频来源 | audioUrl 格式 |
| --- | --- | --- |
| 单词库（cat / dog / apple…） | 真人 MP3 文件 | `/api/audio/cat.mp3` |
| 跟读练习单词 | 真人 MP3 文件 | `/api/audio/cat.mp3` |
| 字母拼读音（A–Z） | 浏览器 TTS | `mock://ay` |
| 绘本句子朗读 | 浏览器 TTS | `mock://This is my mom.` |
| 未下载到音频的单词 | TTS 兜底（用文件名朗读） | 自动回退 |

- **下载脚本** `backend/scripts/download_audio.py` 遍历词库，从词典 API 下载美式英语真人发音 MP3 到 `uploads/audio/`，并更新数据库 `word.audioUrl`。
- **后端静态服务** FastAPI 挂载 `/api/audio` 目录，Nginx 反代 `/api/` 到后端。
- **前端播放** `playAudio()` 对真实音频用 `fetch` → blob → `Audio` 播放（兼容 Vite 代理）；`mock://` 前缀走浏览器 TTS；音频 404 时自动用文件名做 TTS 兜底。
- **种子数据保护** `seed.py` 的 `upsert` 更新时不覆盖 `audioUrl`，避免重启容器后重置已下载的真人发音。

- **自动下载** 后端 `start.sh` 启动时自动运行下载脚本（已有文件自动跳过）。
- **手动重下** 如需强制重新下载所有单词：

```bash
docker exec elk-backend python -m scripts.download_audio --force

# 本地开发环境
cd backend && python -m scripts.download_audio
```

## 语音能力扩展点

## 后续扩展（TODO）

- 单词级掌握状态跟踪（精确到每个单词的对错次数）
- 真实 ASR / TTS / 发音评分接入
- 移动端：基于 React Native 复用 `api` / `store` / `types` 层
- 家长推送提醒、学习报告日推送
- 内容管理后台

## 许可

本项目为第一阶段教学示例，暂不开源许可。
