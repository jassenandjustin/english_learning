import { cn } from '@/utils/cn'

interface StarRatingProps {
  earned: number
  total: number
  size?: 'sm' | 'md' | 'lg'
  animate?: boolean
}

const sizeMap = { sm: 'text-xl', md: 'text-3xl', lg: 'text-5xl' }

export function StarRating({ earned, total, size = 'md', animate }: StarRatingProps) {
  return (
    <div className="flex gap-1 justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={cn(
            sizeMap[size],
            'transition-all duration-300',
            i < earned ? 'opacity-100' : 'opacity-30 grayscale',
            animate && i < earned && 'star-animation'
          )}
          style={{ animationDelay: `${i * 0.15}s` }}
        >
          ⭐
        </span>
      ))}
    </div>
  )
}
