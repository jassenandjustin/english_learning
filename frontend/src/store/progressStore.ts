import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { TaskItem } from '@/types'

// 每日任务模板（每天自动重置）
const TASK_TEMPLATE: Omit<TaskItem, 'id'>[] = [
  { type: 'word_listen', title: '学单词',   description: '学习本单元新单词',   status: 'pending', stars: 3 },
  { type: 'book_read',   title: '看绘本',   description: '读一本单元小绘本',   status: 'pending', stars: 3 },
  { type: 'speaking',    title: '跟读练习', description: '听一听，读一读',     status: 'pending', stars: 2 },
  { type: 'word_game',   title: '选词游戏', description: '听音选词大挑战',     status: 'pending', stars: 2 },
]
const TODAY_TOTAL = 10
const VALID_TYPES = new Set(TASK_TEMPLATE.map(t => t.type))
const SCHEMA_VERSION = 2

/** 本地日期字符串 YYYY-MM-DD（按本地时区）。 */
export function dateStr(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export interface DayRecord { date: string; earnedStars: number; totalStars: number }
export interface TodayTask { date: string; items: TaskItem[]; earnedStars: number; totalStars: number }
export interface ChildProgress {
  today: TodayTask
  history: DayRecord[]   // 过往每天的记录（本月及以前）
  totalStars: number     // 累计星星（所有天总和）
}

function freshToday(): TodayTask {
  return {
    date: dateStr(),
    items: TASK_TEMPLATE.map((t, i) => ({ ...t, id: `t${i + 1}` } as TaskItem)),
    earnedStars: 0,
    totalStars: TODAY_TOTAL,
  }
}

function emptyProgress(): ChildProgress {
  return { today: freshToday(), history: [], totalStars: 0 }
}

interface ProgressState {
  data: Record<string, ChildProgress>   // 按 childId 隔离
  activeChildId: string | null

  initForChild: (childId: string) => void
  completeTaskItem: (itemId: string) => number       // 返回本次新增星星
  getToday: () => TodayTask | null
  getTotalStars: () => number
  getMonthRecords: (year: number, month: number) => DayRecord[]   // month: 0-11
  isDayCompleted: (date: string) => boolean
  resetToday: () => void
}

/**
 * 离线学习进度 store —— 单一权威：
 *  - 今日任务按日历日自动重置（新的一天 → 归档昨天、开新任务）
 *  - 累计星星跨天累加，永不被后端 fetchChildren 覆盖
 *  - 按 childId 隔离，支持多孩子共用一台设备
 */
export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      data: {},
      activeChildId: null,

      initForChild: (childId) => {
        set(s => {
          const next = { ...s.data }
          const cur = next[childId]
          if (!cur) {
            next[childId] = emptyProgress()
          } else {
            // 跨天 → 把昨天的 today 归档进 history，开新的一天
            const today = dateStr()
            if (cur.today.date !== today) {
              const rec: DayRecord = {
                date: cur.today.date,
                earnedStars: cur.today.earnedStars,
                totalStars: cur.today.totalStars,
              }
              const history = cur.history.filter(h => h.date !== rec.date)
              history.push(rec)
              next[childId] = { ...cur, today: freshToday(), history }
            }
          }
          return { data: next, activeChildId: childId }
        })
      },

      completeTaskItem: (itemId) => {
        const s = get()
        const cid = s.activeChildId
        if (!cid) return 0
        const cp = s.data[cid]
        if (!cp) return 0
        const item = cp.today.items.find(i => i.id === itemId)
        if (!item || item.status === 'completed') return 0
        const newEarned = cp.today.earnedStars + item.stars
        const updated: ChildProgress = {
          ...cp,
          today: {
            ...cp.today,
            items: cp.today.items.map(i =>
              i.id === itemId ? { ...i, status: 'completed' as const } : i
            ),
            earnedStars: newEarned,
          },
          totalStars: cp.totalStars + item.stars,
        }
        set(st => ({ data: { ...st.data, [cid]: updated } }))
        return item.stars
      },

      getToday: () => {
        const s = get()
        if (!s.activeChildId) return null
        return s.data[s.activeChildId]?.today ?? null
      },

      getTotalStars: () => {
        const s = get()
        if (!s.activeChildId) return 0
        return s.data[s.activeChildId]?.totalStars ?? 0
      },

      getMonthRecords: (year, month) => {
        const s = get()
        if (!s.activeChildId) return []
        const cp = s.data[s.activeChildId]
        if (!cp) return []
        const prefix = `${year}-${String(month + 1).padStart(2, '0')}`
        const all = [...cp.history]
        if (cp.today.date.startsWith(prefix)) {
          all.push({ date: cp.today.date, earnedStars: cp.today.earnedStars, totalStars: cp.today.totalStars })
        }
        return all.filter(h => h.date.startsWith(prefix))
      },

      isDayCompleted: (date) => {
        const s = get()
        if (!s.activeChildId) return false
        const cp = s.data[s.activeChildId]
        if (!cp) return false
        if (cp.today.date === date) return cp.today.earnedStars > 0
        return cp.history.some(h => h.date === date && h.earnedStars > 0)
      },

      resetToday: () => {
        const s = get()
        const cid = s.activeChildId
        if (!cid || !s.data[cid]) return
        set(st => ({
          data: { ...st.data, [cid]: { ...st.data[cid], today: freshToday() } },
        }))
      },
    }),
    {
      name: 'elk-progress',
      version: SCHEMA_VERSION,
      // 旧版本（任务模板含 exercise 等已废弃类型）→ 迁移到新模板
      migrate: (persisted: unknown, version: number) => {
        if (!persisted || typeof persisted !== 'object') return persisted as never
        if (version >= SCHEMA_VERSION) return persisted as never

        type Legacy = {
          data?: Record<string, {
            today?: { items?: { type?: string }[] }
            history?: unknown[]
            totalStars?: number
          }>
          activeChildId?: string | null
        }
        const old = persisted as Legacy
        const data: Record<string, ChildProgress> = {}

        for (const [childId, cp] of Object.entries(old.data ?? {})) {
          const items = cp?.today?.items ?? []
          const history = (cp?.history ?? []) as DayRecord[]
          // 只要当天任务里还有已废弃/未知的类型，就用新模板重开当天任务
          const hasStaleItem = items.some(i => !i?.type || !VALID_TYPES.has(i.type as never))
          let today = cp?.today as unknown as TodayTask | undefined

          if (hasStaleItem || !today || !Array.isArray(today.items)) {
            // 旧当天的已赚星星不丢：并入历史记录
            if (today?.date && (today.earnedStars ?? 0) > 0) {
              const kept = history.filter(h => h.date !== today!.date)
              kept.push({
                date: today.date,
                earnedStars: today.earnedStars ?? 0,
                totalStars: today.totalStars ?? TODAY_TOTAL,
              })
              history.length = 0
              history.push(...kept)
            }
            today = freshToday()
          }

          data[childId] = {
            today,
            history,
            totalStars: cp?.totalStars ?? 0,
          }
        }

        return { data, activeChildId: old.activeChildId ?? null }
      },
    },
  ),
)
