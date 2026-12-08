import type { Word, Book } from '@/types'
import { MOCK_WORDS, MOCK_BOOKS } from '@/utils/mockData'
import { apiClient } from './client'

export const learningApi = {
  getWords: async (params?: {
    category?: string
    level?: number
    unit?: number
    extended?: boolean
    childId?: string
  }): Promise<Word[]> => {
    try {
      const query = new URLSearchParams()
      if (params?.level) query.set('level', String(params.level))
      if (params?.category) query.set('category', params.category)
      if (params?.unit) query.set('unit', String(params.unit))
      if (params?.extended !== undefined) query.set('extended', String(params.extended))
      if (params?.childId) query.set('childId', params.childId)
      const res = await apiClient.get<Word[]>(`/words?${query}`)
      return res.data
    } catch {
      if (params?.unit) return [] // 单元词无离线 mock 数据
      return MOCK_WORDS.filter(w =>
        (!params?.level || w.level === params.level) &&
        (!params?.category || w.category === params.category)
      )
    }
  },

  getBooks: async (params?: { level?: number; unit?: number }): Promise<Book[]> => {
    try {
      const query = new URLSearchParams()
      if (params?.level) query.set('level', String(params.level))
      if (params?.unit) query.set('unit', String(params.unit))
      const res = await apiClient.get<Book[]>(`/books?${query}`)
      return res.data
    } catch {
      return MOCK_BOOKS.filter(b => !params?.level || b.level === params.level)
    }
  },

  getBook: async (id: string): Promise<Book | undefined> => {
    try {
      const res = await apiClient.get<Book>(`/books/${id}`)
      return res.data
    } catch {
      return MOCK_BOOKS.find(b => b.id === id)
    }
  },

  recordWordLearned: async (childId: string, wordId: string) => {
    try {
      await apiClient.post('/learning/word-learned', { childId, wordId })
    } catch {
      // fail silently
    }
  },
}
