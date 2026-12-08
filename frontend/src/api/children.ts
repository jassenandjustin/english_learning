import { apiClient } from './client'
import type { Child, CreateChildPayload } from '@/types'

// Mock children store for demo
const MOCK_CHILDREN: Child[] = []

export const childrenApi = {
  list: async (): Promise<Child[]> => {
    try {
      const res = await apiClient.get<Child[]>('/children')
      return res.data
    } catch {
      return MOCK_CHILDREN
    }
  },
  create: async (data: CreateChildPayload): Promise<Child> => {
    try {
      const res = await apiClient.post<Child>('/children', data)
      return res.data
    } catch {
      // Mock fallback
      const child: Child = {
        id: `child-${Date.now()}`,
        name: data.name,
        age: data.age,
        avatar: data.avatar,
        level: 0,
        levelName: '待测试',
        totalStars: 0,
        parentId: 'demo-parent',
        createdAt: new Date().toISOString(),
      }
      MOCK_CHILDREN.push(child)
      return child
    }
  },
  update: (id: string, data: Partial<CreateChildPayload>) =>
    apiClient.put<Child>(`/children/${id}`, data).then(r => r.data),
  delete: (id: string) => apiClient.delete(`/children/${id}`),
}
