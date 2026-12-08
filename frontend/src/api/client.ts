import axios from 'axios'
import { storage, TOKEN_KEY } from '@/utils/storage'

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use(config => {
  const token = storage.get<string>(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      storage.remove(TOKEN_KEY)
      // 登录/注册页的 401（密码错误、账号不存在等）不跳转，让页面展示错误提示
      if (!['/login', '/register'].includes(window.location.pathname)) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)
