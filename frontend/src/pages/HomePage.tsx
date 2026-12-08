import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChildStore } from '@/store/childStore'
import { useAuthStore } from '@/store/authStore'
import { useProgressStore, dateStr } from '@/store/progressStore'
import { useUnitStore, getUnitProgress } from '@/store/unitStore'
import { unitMeta } from '@/data/units'
import type { TaskItem } from '@/types'
import { KidLayout } from '@/components/layout/KidLayout'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { TaskCard, TASK_TYPE_CONFIG } from '@/features/daily-task/TaskCard'

// sessionStorage key：记录用户已访问过的任务页（返回首页时自动完成）
const SESSION_KEY = 'elk-task-visited'

const WEEK_HEADERS = ['日', '一', '二', '三', '四', '五', '六']

export default function HomePage() {
  const navigate = useNavigate()
  const activeChild = useChildStore(s => s.activeChild)
  const addStars = useChildStore(s => s.addStars)
  const logout = useAuthStore(s => s.logout)

  const initForChild = useProgressStore(s => s.initForChild)
  const completeTaskItem = useProgressStore(s => s.completeTaskItem)
  // 直接订阅当前孩子的进度对象（更新时产生新引用 → 触发重渲染）
  const childProgress = useProgressStore(s =>
    s.activeChildId ? s.data[s.activeChildId] ?? null : null
  )

  const childId = activeChild?.id ?? ''
  const advanceUnit = useUnitStore(s => s.advanceUnit)
  const initUnit = useUnitStore(s => s.initForChild)
  // 订阅单元记录，advanceUnit 后触发 banner 更新
  const unitProgressRecord = useUnitStore(s => (childId ? s.progress[childId] : undefined))
  const unitProgress = useMemo(
    () => (childId ? getUnitProgress(childId) : null),
    [childId, unitProgressRecord],
  )

  // 当前展示的月份（默认本月）
  const now = new Date()
  const [viewYear, setViewYear] = useState(now.getFullYear())
  const [viewMonth, setViewMonth] = useState(now.getMonth())

  // 初始化进度（按孩子 + 跨天自动重置）
  useEffect(() => {
    if (activeChild?.id) initForChild(activeChild.id)
  }, [activeChild?.id, initForChild])

  // 初始化单元进度（默认从 Unit 1 开始）
  useEffect(() => {
    if (activeChild?.id) initUnit(activeChild.id)
  }, [activeChild?.id, initUnit])

  // 返回首页时：把已访问过的任务标记完成，星星计数 + 进度条更新
  useEffect(() => {
    const visited = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]') as string[]
    if (visited.length === 0) return
    sessionStorage.removeItem(SESSION_KEY)
    let starsEarned = 0
    for (const id of visited) {
      starsEarned += completeTaskItem(id)
    }
    if (starsEarned > 0) addStars(starsEarned)
  }, [completeTaskItem, addStars])

  const today = childProgress?.today
  const totalStars = childProgress?.totalStars ?? 0
  const history = childProgress?.history ?? []

  // 本月日历单元格
  const todayDateStr = dateStr()
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay() // 0=周日
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`
    const recMap = new Map<string, number>()
    for (const r of history) if (r.date.startsWith(prefix)) recMap.set(r.date, r.earnedStars)
    if (today && today.date.startsWith(prefix)) recMap.set(today.date, today.earnedStars)
    const cells: (number | null)[] = []
    for (let i = 0; i < firstDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    return { cells, recMap }
  }, [viewYear, viewMonth, history, today])

  if (!activeChild) { navigate('/children'); return null }

  const greeting = () => {
    const h = new Date().getHours()
    return h < 12 ? '早上好' : h < 18 ? '下午好' : '晚上好'
  }

  // 点击"开始"：记录已访问该任务 → 跳转任务页（返回首页时自动完成并计星）
  const handleStartTask = (item: TaskItem) => {
    const visited = JSON.parse(sessionStorage.getItem(SESSION_KEY) || '[]') as string[]
    if (!visited.includes(item.id)) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify([...visited, item.id]))
    }
    navigate(TASK_TYPE_CONFIG[item.type].route)
  }

  const switchMonth = (delta: number) => {
    let m = viewMonth + delta
    let y = viewYear
    if (m < 0) { m = 11; y -= 1 }
    else if (m > 11) { m = 0; y += 1 }
    setViewMonth(m)
    setViewYear(y)
  }

  const earnedToday = today?.earnedStars ?? 0
  const totalToday = today?.totalStars ?? 10

  return (
    <KidLayout showBack={false}>
      <div className="p-5 max-w-lg mx-auto">
        {/* Greeting row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-black text-gray-800">{greeting()}，{activeChild.name}！</h1>
            <p className="text-gray-500">今天的任务等着你 🌟</p>
          </div>
          <button onClick={() => navigate('/children')} className="text-4xl bubble-btn">
            {activeChild.avatar}
          </button>
        </div>

        {/* 本周学习单元 banner */}
        {unitProgress && (
          <button
            onClick={() => navigate('/learn/words')}
            className="bg-gradient-to-r from-primary-400 to-secondary-400 rounded-4xl p-4 mb-6 w-full flex items-center gap-4 shadow-md bubble-btn text-left"
          >
            {unitProgress.unit.image
              ? <img src={unitProgress.unit.image} alt={unitProgress.unit.title} className="w-16 h-16 rounded-2xl object-cover border-2 border-white/60 flex-shrink-0" />
              : <div className="w-16 h-16 rounded-2xl bg-white/30 flex items-center justify-center text-3xl">📘</div>}
            <div className="text-white min-w-0">
              <p className="text-xs font-bold opacity-90">本周学习 · Unit {unitProgress.unitNumber}</p>
              <p className="text-xl font-black truncate">{unitProgress.unit.title}</p>
              <p className="text-sm opacity-90">
                {unitProgress.unit.titleZh} · 第 {unitProgress.dayIndex + 1} 天 / 7
              </p>
            </div>
          </button>
        )}

        {/* Stars banner */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-4xl p-6 mb-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-sm opacity-80">今日进度</p>
              <p className="text-4xl font-black">⭐ {earnedToday} / {totalToday}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-80">累计星星</p>
              <p className="text-3xl font-black">⭐ {totalStars}</p>
            </div>
          </div>
          <ProgressBar value={earnedToday} max={totalToday} color="yellow" />
        </div>

        {/* 日历：本月打卡 */}
        <div className="bg-white rounded-4xl p-5 mb-6 shadow-md">
          <div className="flex items-center justify-between mb-3">
            <button onClick={() => switchMonth(-1)} className="w-9 h-9 rounded-full bg-gray-100 bubble-btn text-lg">‹</button>
            <h2 className="text-lg font-black text-gray-700">
              {viewYear}年{viewMonth + 1}月
            </h2>
            <button onClick={() => switchMonth(1)} className="w-9 h-9 rounded-full bg-gray-100 bubble-btn text-lg">›</button>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEK_HEADERS.map(h => (
              <div key={h} className="text-center text-xs text-gray-400 font-bold py-1">{h}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.cells.map((day, idx) => {
              if (day === null) return <div key={idx} />
              const ds = dateStr(new Date(viewYear, viewMonth, day))
              const earned = calendarCells.recMap.get(ds) ?? 0
              const isToday = ds === todayDateStr
              const isFuture = new Date(viewYear, viewMonth, day) > new Date(now.getFullYear(), now.getMonth(), now.getDate())
              return (
                <div
                  key={idx}
                  className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm transition-all ${
                    isToday
                      ? 'bg-primary-500 text-white font-black ring-2 ring-primary-300'
                      : earned > 0
                        ? 'bg-yellow-100 text-yellow-700 font-bold'
                        : isFuture
                          ? 'text-gray-300'
                          : 'text-gray-500'
                  }`}
                >
                  <span className="leading-none">{day}</span>
                  {earned > 0 && !isToday && (
                    <span className="text-[10px] leading-none mt-0.5">⭐{earned}</span>
                  )}
                  {isToday && earned > 0 && (
                    <span className="text-[10px] leading-none mt-0.5">⭐{earned}</span>
                  )}
                </div>
              )
            })}
          </div>
          <p className="text-center text-xs text-gray-400 mt-3">
            每天完成任务领星星，坚持打卡赢大奖 🎁
          </p>
        </div>

        {/* Task list */}
        <h2 className="text-xl font-black text-gray-700 mb-4">今日任务</h2>
        <div className="space-y-3">
          {(today?.items ?? []).map(item => (
            <TaskCard key={item.id} item={item}
              onStart={() => handleStartTask(item)} />
          ))}
        </div>

        {/* Quick access */}
        <h2 className="text-xl font-black text-gray-700 mt-8 mb-4">探索更多</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: '🔤', label: '字母拼读', route: '/learn/phonics',   bg: 'bg-blue-50 border-blue-200' },
            { icon: '📚', label: '单词库',   route: '/library/words',   bg: 'bg-green-50 border-green-200' },
            { icon: '📖', label: '绘本书架', route: '/learn/books',     bg: 'bg-purple-50 border-purple-200' },
            { icon: '🧩', label: '拼读游戏', route: '/games/spelling',  bg: 'bg-orange-50 border-orange-200' },
          ].map(({ icon, label, route, bg }) => (
            <button key={route} onClick={() => navigate(route)}
              className={`${bg} border-2 rounded-3xl p-5 text-center bubble-btn transition-all`}>
              <div className="text-4xl mb-2">{icon}</div>
              <p className="font-bold text-gray-700">{label}</p>
            </button>
          ))}
        </div>

        {/* 家长控制：手动推进单元（存在下一个单元时显示） */}
        {unitProgress && unitMeta(unitProgress.unitNumber + 1) && (
          <button
            onClick={() => childId && advanceUnit(childId)}
            className="w-full mt-6 py-3 rounded-3xl bg-white border-2 border-dashed border-primary-200 text-primary-500 font-bold text-sm bubble-btn"
          >
            ⏭️ 进入下一单元
          </button>
        )}

        {/* Footer actions */}
        <div className="mt-6 flex gap-3">
          <button onClick={() => navigate('/parent/report')}
            className="flex-1 bg-white border-2 border-gray-200 rounded-3xl p-4 text-center text-gray-600 font-bold bubble-btn hover:bg-gray-50 transition-all">
            📊 家长报告
          </button>
          <button onClick={() => { logout(); navigate('/login') }}
            className="bg-gray-100 rounded-3xl px-4 py-4 text-gray-500 font-bold bubble-btn hover:bg-gray-200 transition-all">
            退出
          </button>
        </div>
      </div>
    </KidLayout>
  )
}
