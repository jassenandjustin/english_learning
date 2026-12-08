import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'

export default function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore(s => s.login)
  const isLoading = useAuthStore(s => s.isLoading)
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      await login(form)
      navigate('/children')
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          setError('无法连接服务器，请确认后端服务已启动')
        } else {
          setError(err.response.data?.detail || '邮箱或密码错误，请重试')
        }
      } else {
        setError('登录失败，请重试')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-100 to-yellow-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-8">
        <div className="text-8xl mb-4 animate-float">⭐</div>
        <h1 className="text-4xl font-black text-primary-600">小星星英语</h1>
        <p className="text-gray-500 mt-2">让孩子爱上英语</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-4xl shadow-2xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">家长登录</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">邮箱地址</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-gray-800 text-base"
              placeholder="请输入邮箱"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-600 mb-2">密码</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-primary-400 focus:outline-none text-gray-800 text-base"
              placeholder="请输入密码"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-3 text-red-600 text-sm text-center">
              {error}
            </div>
          )}

          <Button type="submit" size="lg" className="w-full mt-2" isLoading={isLoading}>
            登录
          </Button>
        </form>

        <p className="text-center text-gray-500 mt-6">
          还没有账号？{' '}
          <Link to="/register" className="text-primary-500 font-bold hover:underline">
            立即注册
          </Link>
        </p>
      </div>
    </div>
  )
}
