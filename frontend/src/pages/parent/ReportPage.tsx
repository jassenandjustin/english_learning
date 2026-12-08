import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChildStore } from '@/store/childStore'
import { useProgressStore, dateStr } from '@/store/progressStore'
import { parentApi } from '@/api/parent'
import type { ParentReport } from '@/types'
import { Button } from '@/components/ui/Button'

function BarChart({ data }: { data: { date: string; value: number }[] }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="flex items-end gap-1 h-20">
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full bg-secondary-400 rounded-t-lg transition-all"
            style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value > 0 ? '4px' : '0' }} />
          <span className="text-xs text-gray-400">{d.date.slice(5)}</span>
        </div>
      ))}
    </div>
  )
}

export default function ParentReportPage() {
  const navigate = useNavigate()
  const { children, activeChild, setActiveChild } = useChildStore()
  const initForChild = useProgressStore(s => s.initForChild)
  const childProgress = useProgressStore(s =>
    s.activeChildId ? s.data[s.activeChildId] ?? null : null
  )
  const [report, setReport] = useState<ParentReport | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (activeChild?.id) initForChild(activeChild.id)
  }, [activeChild?.id, initForChild])

  useEffect(() => {
    if (!activeChild?.id) return
    setIsLoading(true)
    parentApi.getReport(activeChild.id).then(r => { setReport(r); setIsLoading(false) })
  }, [activeChild?.id])

  // 本周（最近 7 天）每日获得星星 —— 来自本地 progressStore，不依赖后端
  const weeklyStars = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of (childProgress?.history ?? [])) map.set(r.date, r.earnedStars)
    if (childProgress?.today) map.set(childProgress.today.date, childProgress.today.earnedStars)
    const days: { date: string; value: number }[] = []
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const ds = dateStr(d)
      days.push({ date: ds, value: map.get(ds) ?? 0 })
    }
    return days
  }, [childProgress])

  const weekTotalStars = weeklyStars.reduce((s, d) => s + d.value, 0)

  return (
    <div className="min-h-screen bg-gray-50 max-w-lg mx-auto">
      {/* Header */}
      <header className="bg-white px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-2xl bubble-btn">←</button>
        <h1 className="text-xl font-black text-gray-800">学习报告</h1>
        <button onClick={() => navigate('/parent/settings')} className="text-2xl bubble-btn">⚙️</button>
      </header>

      {/* Child switcher */}
      {children.length > 1 && (
        <div className="flex gap-2 p-4 bg-white border-b overflow-x-auto scrollbar-hide">
          {children.map(child => (
            <button key={child.id}
              onClick={() => setActiveChild(child)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all bubble-btn ${
                activeChild?.id === child.id ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
              }`}>
              <span>{child.avatar}</span>
              <span>{child.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="p-5 space-y-5">
        {/* 本周获得星星 —— 本地 progressStore，不依赖后端 */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-gray-700">本周获得星星</h2>
            <span className="text-sm font-bold text-yellow-600">⭐ 共 {weekTotalStars}</span>
          </div>
          <BarChart data={weeklyStars} />
        </div>

        {isLoading ? (
          <div className="text-center py-20 text-5xl animate-bounce">📊</div>
        ) : report ? (
          <>
            {/* Today summary */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-black text-gray-700 mb-4">
                今日学习 · {report.date}
              </h2>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { icon: '⏱️', value: `${report.todayDurationMinutes}分钟`, label: '学习时长' },
                  { icon: '📝', value: report.todayWordsLearned.length, label: '新学单词' },
                  { icon: '🎤', value: `${report.todaySpeakingCount}次`, label: '跟读次数' },
                ].map(stat => (
                  <div key={stat.label} className="text-center">
                    <div className="text-3xl mb-1">{stat.icon}</div>
                    <div className="text-2xl font-black text-gray-800">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Words learned today */}
            {report.todayWordsLearned.length > 0 && (
              <div className="bg-white rounded-3xl p-6 shadow-sm">
                <h2 className="text-lg font-black text-gray-700 mb-3">今日新学单词</h2>
                <div className="flex flex-wrap gap-2">
                  {report.todayWordsLearned.map(word => (
                    <span key={word} className="px-4 py-2 bg-green-100 text-green-700 rounded-full font-bold text-sm">
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Weekly chart */}
            <div className="bg-white rounded-3xl p-6 shadow-sm">
              <h2 className="text-lg font-black text-gray-700 mb-4">本周学习时长（分钟）</h2>
              <BarChart data={report.weeklyProgress.map(w => ({ date: w.date, value: w.durationMinutes }))} />
            </div>

            {/* Review words */}
            {report.reviewWords.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-3xl p-6">
                <h2 className="text-lg font-black text-orange-700 mb-3">⚡ 需要复习的单词</h2>
                <div className="flex flex-wrap gap-2">
                  {report.reviewWords.map(word => (
                    <span key={word.id} className="px-4 py-2 bg-white border border-orange-300 text-orange-600 rounded-full font-bold text-sm">
                      {word.word} · {word.translation}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Level info */}
            <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
              <p className="text-gray-500 text-sm mb-1">当前等级</p>
              <p className="text-5xl font-black text-primary-500">Level {activeChild?.level || 1}</p>
              <div className="flex justify-center gap-1 mt-2">
                {Array.from({ length: activeChild?.level || 1 }).map((_, i) => (
                  <span key={i} className="text-2xl">⭐</span>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <div className="text-6xl mb-4">📊</div>
            <p>暂无报告数据</p>
          </div>
        )}

        <Button variant="ghost" className="w-full" onClick={() => navigate('/home')}>
          返回首页
        </Button>
      </div>
    </div>
  )
}
