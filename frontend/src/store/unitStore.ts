import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { UNITS, unitMeta, type UnitMeta } from '@/data/units'

/** 从 baseDate（YYYY-MM-DD）到今天经过的天数（同一天为 0） */
export function daysSince(baseDate: string): number {
  const base = new Date(baseDate + 'T00:00:00')
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const diff = today.getTime() - base.getTime()
  return Math.max(0, Math.floor(diff / 86400000))
}

export interface UnitProgress {
  /** 当前推进基准：在 baseUnit 单元的第 baseDate 天开始 */
  baseUnit: number
  baseDate: string // YYYY-MM-DD
}

interface UnitState {
  progress: Record<string, UnitProgress> // 按 childId 隔离
  initForChild: (childId: string) => void
  advanceUnit: (childId: string) => void
}

function todayStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const useUnitStore = create<UnitState>()(
  persist(
    (set, get) => ({
      progress: {},

      initForChild: (childId) => {
        if (!get().progress[childId]) {
          set(s => ({
            progress: { ...s.progress, [childId]: { baseUnit: 1, baseDate: todayStr() } },
          }))
        }
      },

      advanceUnit: (childId) => {
        set(s => {
          const cur = s.progress[childId]
          const nextUnit = (cur?.baseUnit ?? 1) + 1
          // 超出已定义的单元时不推进
          if (!unitMeta(nextUnit)) return s
          return {
            progress: { ...s.progress, [childId]: { baseUnit: nextUnit, baseDate: todayStr() } },
          }
        })
      },
    }),
    { name: 'elk-unit' },
  ),
)

export interface CurrentUnit {
  unit: UnitMeta
  unitNumber: number
  /** 本单元第几天：0-6 */
  dayIndex: number
  /** 推进基准起算的周数（用于跟读词组种子） */
  weekIndex: number
}

/** 计算孩子当前所处单元与第几天（自动 + 手动推进） */
export function getUnitProgress(childId: string): CurrentUnit {
  const progress = useUnitStore.getState().progress[childId]
  const baseUnit = progress?.baseUnit ?? 1
  const baseDate = progress?.baseDate ?? todayStr()
  const days = daysSince(baseDate)
  const unitNumber = Math.min(baseUnit + Math.floor(days / 7), UNITS.length)
  const unit = unitMeta(unitNumber) ?? UNITS[0]
  return {
    unit,
    unitNumber,
    dayIndex: days % 7,
    weekIndex: Math.floor(days / 7),
  }
}
