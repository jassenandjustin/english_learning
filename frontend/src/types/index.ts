// ============ Auth Types ============
export interface User {
  id: string
  email: string
  name: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

// ============ Child Types ============
export interface Child {
  id: string
  name: string
  age: number
  avatar: string
  level: number
  levelName: string
  totalStars: number
  parentId: string
  createdAt: string
}

export interface CreateChildPayload {
  name: string
  age: number
  avatar: string
}

// ============ Level Types ============
export type LevelNumber = 1 | 2 | 3
export interface Level {
  id: number
  level: LevelNumber
  name: string
  description: string
  minAge: number
  maxAge: number
}

// ============ Word Types ============
export interface Word {
  id: string
  word: string
  translation: string
  phonetic: string
  audioUrl: string
  imageUrl: string
  category: string
  level: LevelNumber
  exampleSentence?: string
  // 单元制学习
  unitNumber?: number | null
  isExtension?: boolean | null
  orderIndex?: number | null
  exampleTranslation?: string | null
  sentenceAudioUrl?: string | null
}

export type WordCategory =
  | 'animals' | 'colors' | 'food' | 'body' | 'family' | 'numbers' | 'shapes' | 'clothes'
  // DK 1000 Useful Words 扩展分类
  | 'house' | 'toys' | 'kitchen' | 'pets' | 'yard' | 'people' | 'country' | 'city'
  | 'farm' | 'wild-animals' | 'sea-animals' | 'transport' | 'noisy-words' | 'jobs'
  | 'places' | 'colors-shapes-numbers' | 'time-weather' | 'story-time' | 'wonderful-words'

// ============ Book Types ============
export interface BookPage {
  id: string
  pageNumber: number
  imageUrl: string
  text: string
  audioUrl: string
  translation: string
}

export interface Book {
  id: string
  title: string
  coverUrl: string
  level: LevelNumber
  pages: BookPage[]
  description: string
  totalPages: number
  unitNumber?: number | null
}

// ============ Daily Task Types ============
export type TaskItemType = 'word_listen' | 'book_read' | 'speaking' | 'word_game'
export type TaskItemStatus = 'pending' | 'in_progress' | 'completed'

export interface TaskItem {
  id: string
  type: TaskItemType
  title: string
  description: string
  status: TaskItemStatus
  stars: number
  contentId?: string
  contentType?: string
}

export interface DailyTask {
  id: string
  childId: string
  date: string
  totalStars: number
  earnedStars: number
  completionRate: number
  items: TaskItem[]
  isCompleted: boolean
}

// ============ Learning Record Types ============
export interface LearningRecord {
  id: string
  childId: string
  date: string
  durationMinutes: number
  wordsLearned: number
  speakingCount: number
  starsEarned: number
}

// ============ Speech Types ============
export interface SpeechScoreResult {
  score: number
  feedback: string
  level: 'excellent' | 'good' | 'try_again'
  // TODO: extend with real ASR fields
  supportAsr: boolean
  supportTts: boolean
  supportPronunciationScore: boolean
}

// ============ Parent Types ============
export interface ParentReport {
  childId: string
  childName: string
  date: string
  todayDurationMinutes: number
  todayWordsLearned: string[]
  todaySpeakingCount: number
  reviewWords: Word[]
  weeklyProgress: {
    date: string
    durationMinutes: number
    starsEarned: number
  }[]
}

export interface ParentSettings {
  id: string
  parentId: string
  childId: string
  dailyLimitMinutes: number
  reminderEnabled: boolean
  reminderTime: string
}

// ============ API Response Types ============
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
