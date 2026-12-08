import type { TaskItem, TaskItemType } from '@/types'
import { Button } from '@/components/ui/Button'

export const TASK_TYPE_CONFIG: Record<TaskItemType, { icon: string; label: string; route: string; color: string }> = {
  word_listen: { icon: '🔤', label: '学单词',   route: '/learn/words',        color: 'bg-blue-100 border-blue-300' },
  book_read:   { icon: '📖', label: '看绘本',   route: '/learn/books',       color: 'bg-green-100 border-green-300' },
  speaking:    { icon: '🎤', label: '跟读练习', route: '/practice/speaking', color: 'bg-purple-100 border-purple-300' },
  word_game:   { icon: '🎯', label: '选词游戏', route: '/games/word',        color: 'bg-yellow-100 border-yellow-300' },
}

// 未知/已废弃任务类型的兜底配置，避免旧缓存导致整页白屏
const FALLBACK_CONFIG = { icon: '📌', label: '学习任务', route: '/home', color: 'bg-gray-100 border-gray-300' }

export function taskConfigOf(type: TaskItemType) {
  return TASK_TYPE_CONFIG[type] ?? FALLBACK_CONFIG
}

interface TaskCardProps {
  item: TaskItem
  onStart: () => void
}

export function TaskCard({ item, onStart }: TaskCardProps) {
  const cfg = taskConfigOf(item.type)
  return (
    <div className={`rounded-3xl border-2 p-5 transition-all ${cfg.color} ${item.status === 'completed' ? 'opacity-60' : 'shadow-md'}`}>
      <div className="flex items-center gap-4">
        <span className="text-5xl flex-shrink-0">{cfg.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="font-black text-gray-800 text-lg">{cfg.label}</p>
          <p className="text-gray-500 text-sm truncate">{item.description}</p>
        </div>
        <div className="text-right flex-shrink-0">
          {item.status === 'completed'
            ? <span className="text-3xl">✅</span>
            : <Button size="sm" onClick={onStart}>开始</Button>
          }
          <p className="text-xs text-yellow-600 mt-1">⭐ ×{item.stars}</p>
        </div>
      </div>
    </div>
  )
}
