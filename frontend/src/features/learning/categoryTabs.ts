import type { WordCategory } from '@/types'

export const CATEGORY_TABS: { key: WordCategory | 'all'; label: string; icon: string }[] = [
  { key: 'all',     label: '全部', icon: '🌈' },
  { key: 'animals', label: '动物', icon: '🐱' },
  { key: 'colors',  label: '颜色', icon: '🎨' },
  { key: 'food',    label: '食物', icon: '🍎' },
  { key: 'body',    label: '身体', icon: '👀' },
  { key: 'family',  label: '家人', icon: '👨‍👩‍👧' },
  { key: 'numbers', label: '数字', icon: '🔢' },
  { key: 'shapes',  label: '形状', icon: '⭐' },
  { key: 'clothes', label: '衣服', icon: '👕' },
  // DK 扩展分类
  { key: 'house',    label: '家居', icon: '🏠' },
  { key: 'toys',     label: '玩具', icon: '🧸' },
  { key: 'kitchen',  label: '厨房', icon: '🍳' },
  { key: 'pets',     label: '宠物', icon: '🐶' },
  { key: 'yard',     label: '庭院', icon: '🏡' },
  { key: 'people',   label: '人物', icon: '🧒' },
  { key: 'country',  label: '乡村', icon: '⛰️' },
  { key: 'city',     label: '城市', icon: '🏙️' },
  { key: 'farm',     label: '农场', icon: '🚜' },
  { key: 'wild-animals', label: '野生动物', icon: '🦁' },
  { key: 'sea-animals',  label: '海洋动物', icon: '🐠' },
  { key: 'transport', label: '交通', icon: '🚗' },
  { key: 'noisy-words', label: '拟声词', icon: '🔊' },
  { key: 'jobs',     label: '职业', icon: '👨‍🍳' },
  { key: 'places',   label: '场所', icon: '🏪' },
  { key: 'colors-shapes-numbers', label: '色彩形状数字', icon: '🔴' },
  { key: 'time-weather', label: '时间天气', icon: '☀️' },
  { key: 'story-time', label: '故事词汇', icon: '📖' },
  { key: 'wonderful-words', label: '奇妙词', icon: '✨' },
]

// 分类默认 icon：未在 WORD_EMOJI/DK_WORD_EMOJI 命中的单词用此兜底
export const CATEGORY_ICON: Record<string, string> = Object.fromEntries(
  CATEGORY_TABS.filter(t => t.key !== 'all').map(t => [t.key, t.icon])
)
