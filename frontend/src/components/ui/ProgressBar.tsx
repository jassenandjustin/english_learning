import { cn } from '@/utils/cn'

interface ProgressBarProps {
  value: number
  max?: number
  color?: 'primary' | 'secondary' | 'yellow'
  className?: string
  showLabel?: boolean
}

const colorMap = {
  primary:   'bg-primary-500',
  secondary: 'bg-secondary-400',
  yellow:    'bg-accent-yellow',
}

export function ProgressBar({ value, max = 100, color = 'primary', className, showLabel }: ProgressBarProps) {
  const pct = Math.min(100, max === 0 ? 0 : Math.round((value / max) * 100))
  return (
    <div className={cn('relative', className)}>
      <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-700 ease-out', colorMap[color])}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="absolute right-0 -top-6 text-sm font-bold text-gray-600">{pct}%</span>
      )}
    </div>
  )
}
