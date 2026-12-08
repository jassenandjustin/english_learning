import { apiClient } from './client'
import type { ParentReport, ParentSettings } from '@/types'
import { MOCK_WORDS } from '@/utils/mockData'

const mockReport = (childId: string): ParentReport => ({
  childId,
  childName: '宝贝',
  date: new Date().toISOString().split('T')[0],
  todayDurationMinutes: 8,
  todayWordsLearned: ['Cat', 'Dog', 'Apple'],
  todaySpeakingCount: 5,
  reviewWords: MOCK_WORDS.slice(0, 3),
  weeklyProgress: Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return {
      date: d.toISOString().split('T')[0],
      durationMinutes: Math.floor(Math.random() * 10) + 3,
      starsEarned: Math.floor(Math.random() * 8) + 2,
    }
  }),
})

export const parentApi = {
  getReport: async (childId: string, date?: string): Promise<ParentReport> => {
    try {
      const res = await apiClient.get<ParentReport>(
        `/parent/report?childId=${childId}${date ? `&date=${date}` : ''}`
      )
      return res.data
    } catch {
      return mockReport(childId)
    }
  },

  getSettings: async (childId: string): Promise<ParentSettings> => {
    try {
      const res = await apiClient.get<ParentSettings>(`/parent/settings?childId=${childId}`)
      return res.data
    } catch {
      return {
        id: 'mock-settings',
        parentId: 'demo-parent',
        childId,
        dailyLimitMinutes: 30,
        reminderEnabled: false,
        reminderTime: '19:00',
      }
    }
  },

  updateSettings: async (data: Partial<ParentSettings> & { childId: string }): Promise<ParentSettings> => {
    try {
      const res = await apiClient.put<ParentSettings>('/parent/settings', data)
      return res.data
    } catch {
      return { id: 'mock', parentId: 'demo', reminderEnabled: false, reminderTime: '19:00', dailyLimitMinutes: 30, ...data } as ParentSettings
    }
  },
}
