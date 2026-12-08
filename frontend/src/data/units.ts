// ============ 单元课程配置 ============
// 单元是固定的课程内容：元信息在前端常量，词句数据由后端种子提供。

export interface UnitMeta {
  number: number
  slug: string
  title: string
  titleZh: string
  image: string
}

export const UNITS: UnitMeta[] = [
  {
    number: 1,
    slug: 'me-and-my-body',
    title: 'Me and My Body',
    titleZh: '我的身体',
    image: '/assets/images/units/unit1.png',
  },
]

/** 获取单元元信息（不存在时返回 undefined） */
export function unitMeta(number: number): UnitMeta | undefined {
  return UNITS.find(u => u.number === number)
}

/**
 * 把 total 个单词均匀分配到 7 天（前面天数多 1 个）。
 * 例：19 → [3, 3, 3, 3, 3, 2, 2]；25 → [4, 4, 4, 4, 4, 3, 2]
 */
export function dayWordChunks(total: number, days = 7): number[] {
  const chunks: number[] = []
  const base = Math.floor(total / days)
  const extra = total % days
  for (let i = 0; i < days; i++) {
    chunks.push(base + (i < extra ? 1 : 0))
  }
  return chunks
}
