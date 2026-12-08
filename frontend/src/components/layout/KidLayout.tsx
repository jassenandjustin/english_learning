import { useNavigate } from 'react-router-dom'
import { useChildStore } from '@/store/childStore'
import { useProgressStore } from '@/store/progressStore'
import { ProgressBar } from '@/components/ui/ProgressBar'

interface KidLayoutProps {
  children: React.ReactNode
  title?: string
  showBack?: boolean
  showProgress?: boolean
}

export function KidLayout({ children, title, showBack = true, showProgress }: KidLayoutProps) {
  const navigate = useNavigate()
  const activeChild = useChildStore(s => s.activeChild)
  const today = useProgressStore(s =>
    s.activeChildId ? s.data[s.activeChildId]?.today ?? null : null
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100 to-blue-50 flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        {showBack ? (
          <button
            onClick={() => navigate(-1)}
            className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl bubble-btn hover:bg-gray-200 transition-all"
            aria-label="返回"
          >
            ←
          </button>
        ) : <div className="w-12 h-12" />}

        {title && <h1 className="text-xl font-black text-gray-700">{title}</h1>}

        <div className="flex items-center gap-2">
          <span className="text-2xl">{activeChild?.avatar || '🐱'}</span>
          <span className="font-bold text-gray-600 text-sm hidden sm:block">{activeChild?.name}</span>
        </div>
      </header>

      {/* Daily progress */}
      {showProgress && today && (
        <div className="px-4 py-2 bg-white/60">
          <ProgressBar
            value={today.earnedStars}
            max={today.totalStars}
            color="yellow"
          />
          <p className="text-xs text-center text-gray-500 mt-1">
            ⭐ {today.earnedStars} / {today.totalStars}
          </p>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
