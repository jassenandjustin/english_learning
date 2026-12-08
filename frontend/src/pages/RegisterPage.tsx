import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'

export default function RegisterPage() {
  const navigate = useNavigate()
  const register = useAuthStore(s => s.register)
  const isLoading = useAuthStore(s => s.isLoading)
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('两次密码不一致'); return }
    if (form.password.length < 6) { setError('密码至少需要6位'); return }
    try {
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/children')
    } catch (err) {
      if (isAxiosError(err)) {
        if (!err.response) {
          setError('无法连接服务器，请确认后端服务已启动')
        } else {
          setError(err.response.data?.detail || '注册失败，请重试')
        }
      } else {
        setError('注册失败，请重试')
      }
    }
  }

  const fields = [
    { label: '您的姓名', key: 'name', type: 'text', placeholder: '请输入您的名字' },
    { label: '邮箱地址', key: 'email', type: 'email', placeholder: '请输入邮箱' },
    { label: '设置密码', key: 'password', type: 'password', placeholder: '至少6位密码' },
    { label: '确认密码', key: 'confirm', type: 'password', placeholder: '再次输入密码' },
  ] as const

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary-100 to-blue-50 flex flex-col items-center justify-center p-6">
      <div className="text-center mb-8">
        <div className="text-7xl mb-4">🌟</div>
        <h1 className="text-3xl font-black text-secondary-600">创建家长账号</h1>
        <p className="text-gray-500 mt-2">开启孩子的英语之旅</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-4xl shadow-2xl p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ label, key, type, placeholder }) => (
            <div key={key}>
              <label className="block text-sm font-bold text-gray-600 mb-2">{label}</label>
              <input
                type={type}
                required
                value={form[key]}
                onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                className="w-full px-4 py-3 rounded-2xl border-2 border-gray-200 focus:border-secondary-400 focus:outline-none text-base"
                placeholder={placeholder}
              />
            </div>
          ))}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-3 text-red-600 text-sm text-center">
              {error}
            </div>
          )}

          <Button type="submit" variant="secondary" size="lg" className="w-full mt-2" isLoading={isLoading}>
            注册账号
          </Button>
        </form>

        <p className="text-center text-gray-500 mt-6">
          已有账号？{' '}
          <Link to="/login" className="text-secondary-500 font-bold hover:underline">
            立即登录
          </Link>
        </p>
      </div>
    </div>
  )
}
