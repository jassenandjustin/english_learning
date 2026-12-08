import { apiClient } from './client'
import type { User } from '@/types'

export interface LoginPayload { email: string; password: string }
export interface RegisterPayload { email: string; password: string; name: string }
export interface AuthResponse { token: string; user: User }

export const authApi = {
  login: async (data: LoginPayload): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/login', data)
    return res.data
  },
  register: async (data: RegisterPayload): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/register', data)
    return res.data
  },
  logout: () => apiClient.post('/auth/logout').catch(() => {}),
  me: () => apiClient.get<User>('/auth/me').then(r => r.data),
}
