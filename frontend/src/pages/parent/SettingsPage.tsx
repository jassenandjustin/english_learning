import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChildStore } from '@/store/childStore'
import { parentApi } from '@/api/parent'
import type { ParentSettings as Settings } from '@/types'
import { Button } from '@/components/ui/Button'

export default function ParentSettingsPage() {
  const navigate = useNavigate()
  const { children, activeChild, setActiveChild } = useChildStore()
  const [settings, setSettings] = useState<Settings | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!activeChild?.id) return
    parentApi.getSettings(activeChild.id).then(setSettings)
  }, [activeChild?.id])

  const handleSave = async () => {
    if (!settings || !activeChild) return
    setSaving(true)
    try {
      const updated = await parentApi.updateSettings({
        childId: activeChild.id,
        dailyLimitMinutes: settings.dailyLimitMinutes,
        reminderEnabled: settings.reminderEnabled,
        reminderTime: settings.reminderTime,
      })
      setSettings(updated)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 max-w-lg mx-auto">
      <header className="bg-white px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-10">
        <button onClick={() => navigate(-1)} className="text-2xl bubble-btn">←</button>
        <h1 className="text-xl font-black text-gray-800">家长设置</h1>
        <div className="w-6" />
      </header>

      <div className="p-5 space-y-5">
        {/* Child switcher */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <h2 className="text-lg font-black text-gray-700 mb-4">当前孩子</h2>
          <div className="flex flex-wrap gap-2">
            {children.map(child => (
              <button key={child.id}
                onClick={() => setActiveChild(child)}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-bold transition-all bubble-btn ${
                  activeChild?.id === child.id ? 'bg-primary-500 text-white shadow-md' : 'bg-gray-100 text-gray-600'
                }`}>
                <span className="text-xl">{child.avatar}</span>
                <span>{child.name}</span>
              </button>
            ))}
          </div>
          <button onClick={() => navigate('/children')}
            className="mt-3 text-sm text-primary-500 font-bold underline">
            管理孩子档案 →
          </button>
        </div>

        {/* Daily limit */}
        {settings && (
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-gray-700 mb-2">每日学习时长上限</h2>
            <p className="text-gray-400 text-sm mb-4">超过时长后孩子今天将无法继续学习</p>
            <div className="flex items-center justify-between mb-4">
              <span className="text-4xl font-black text-primary-500">{settings.dailyLimitMinutes}</span>
              <span className="text-gray-500 font-bold">分钟 / 天</span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={settings.dailyLimitMinutes}
              onChange={e => setSettings({ ...settings, dailyLimitMinutes: Number(e.target.value) })}
              className="w-full accent-primary-500 cursor-pointer"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>5分钟</span>
              <span>60分钟</span>
            </div>
          </div>
        )}

        {/* Reminder */}
        {settings && (
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-lg font-black text-gray-700 mb-4">每日学习提醒</h2>
            <label className="flex items-center justify-between mb-4 cursor-pointer">
              <span className="text-gray-600 font-bold">开启提醒</span>
              <button
                onClick={() => setSettings({ ...settings, reminderEnabled: !settings.reminderEnabled })}
                className={`w-16 h-9 rounded-full transition-all relative ${settings.reminderEnabled ? 'bg-secondary-400' : 'bg-gray-200'}`}
              >
                <span className={`absolute top-1 w-7 h-7 bg-white rounded-full shadow transition-all ${settings.reminderEnabled ? 'left-8' : 'left-1'}`} />
              </button>
            </label>
            {settings.reminderEnabled && (
              <div>
                <p className="text-gray-600 font-bold mb-2">提醒时间</p>
                <input
                  type="time"
                  value={settings.reminderTime}
                  onChange={e => setSettings({ ...settings, reminderTime: e.target.value })}
                  className="px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-secondary-400 focus:outline-none text-lg"
                />
              </div>
            )}
          </div>
        )}

        {/* About */}
        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <h2 className="text-lg font-black text-gray-700 mb-3">关于</h2>
          <div className="space-y-2 text-sm text-gray-500">
            <p>小星星英语 · 第一阶段（网页版）</p>
            <p>适用于 3-8 岁儿童的英语启蒙应用</p>
            <p className="text-gray-400">版本 0.1.0</p>
          </div>
        </div>

        <Button size="lg" className="w-full" onClick={handleSave} isLoading={saving}>
          {saved ? '✅ 已保存' : '保存设置'}
        </Button>
      </div>
    </div>
  )
}
