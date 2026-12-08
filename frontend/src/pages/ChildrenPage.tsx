import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChildStore } from '@/store/childStore'
import { useAuthStore } from '@/store/authStore'
import { useProgressStore } from '@/store/progressStore'
import type { Child } from '@/types'
import { Button } from '@/components/ui/Button'
import { AVATAR_OPTIONS } from '@/utils/mockData'

export default function ChildrenPage() {
  const navigate = useNavigate()
  const { children, fetchChildren, createChild, setActiveChild } = useChildStore()
  const logout = useAuthStore(s => s.logout)
  const user = useAuthStore(s => s.user)
  // 累计星星以本地 progressStore 为准（后端可能为 0）
  const progressData = useProgressStore(s => s.data)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: '', age: 5, avatar: '🐱' })
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => { fetchChildren() }, [fetchChildren])

  const starsOf = (child: Child) => progressData[child.id]?.totalStars ?? child.totalStars

  const handleSelect = (child: Child) => {
    setActiveChild(child)
    navigate('/home')
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    try {
      await createChild(form)
      setShowCreate(false)
      setForm({ name: '', age: 5, avatar: '🐱' })
      navigate('/home')
    } finally {
      setIsCreating(false)
    }
  }

  const levelColors = ['bg-gray-100 text-gray-600', 'bg-green-100 text-green-700', 'bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700']
  const levelLabels = ['待测试', 'Level 1 ⭐', 'Level 2 ⭐⭐', 'Level 3 ⭐⭐⭐']

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-100 to-orange-50 p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-800">你好，{user?.name || '家长'}！</h1>
          <p className="text-gray-500">选择孩子开始学习</p>
        </div>
        <button onClick={() => { logout(); navigate('/login') }}
          className="text-sm text-gray-400 hover:text-gray-600 underline">
          退出
        </button>
      </div>

      {/* Children grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {children.map(child => (
          <button key={child.id} onClick={() => handleSelect(child)}
            className="bg-white rounded-4xl p-6 shadow-lg hover:shadow-xl transition-all bubble-btn text-center">
            <div className="text-6xl mb-3">{child.avatar}</div>
            <p className="font-black text-gray-800 text-lg">{child.name}</p>
            <p className="text-gray-500 text-sm">{child.age}岁</p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${levelColors[child.level || 1] || levelColors[0]}`}>
              {levelLabels[child.level || 1] || levelLabels[0]}
            </span>
            <div className="mt-2 text-yellow-500 text-sm font-bold">⭐ {starsOf(child)}</div>
          </button>
        ))}

        <button onClick={() => setShowCreate(true)}
          className="bg-white/70 border-4 border-dashed border-primary-300 rounded-4xl p-6 text-center hover:bg-white hover:border-primary-500 transition-all bubble-btn min-h-[160px] flex flex-col items-center justify-center">
          <div className="text-5xl mb-3">➕</div>
          <p className="font-bold text-primary-500">添加孩子</p>
        </button>
      </div>

      <button onClick={() => navigate('/parent/report')}
        className="w-full bg-white rounded-3xl p-4 shadow text-center text-gray-600 font-bold hover:bg-gray-50 transition-all bubble-btn">
        📊 查看学习报告
      </button>

      {/* Create child modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-4xl p-8 w-full max-w-sm shadow-2xl">
            <h2 className="text-2xl font-black text-gray-800 mb-6 text-center">添加孩子</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2">孩子昵称</label>
                <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-base"
                  placeholder="小明、小花..." />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2">年龄</label>
                <div className="flex gap-2 flex-wrap">
                  {[3,4,5,6,7,8].map(age => (
                    <button key={age} type="button" onClick={() => setForm(f => ({ ...f, age }))}
                      className={`w-12 h-12 rounded-2xl font-bold text-lg transition-all bubble-btn ${form.age === age ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-700'}`}>
                      {age}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-600 mb-2">选择头像</label>
                <div className="grid grid-cols-5 gap-2">
                  {AVATAR_OPTIONS.map(av => (
                    <button key={av} type="button" onClick={() => setForm(f => ({ ...f, avatar: av }))}
                      className={`text-3xl p-2 rounded-2xl transition-all bubble-btn ${form.avatar === av ? 'bg-primary-100 ring-2 ring-primary-500' : 'hover:bg-gray-100'}`}>
                      {av}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="ghost" size="md" className="flex-1" onClick={() => setShowCreate(false)}>取消</Button>
                <Button type="submit" size="md" className="flex-1" isLoading={isCreating}>添加</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
