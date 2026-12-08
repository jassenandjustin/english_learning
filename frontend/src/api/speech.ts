import { apiClient } from './client'
import type { SpeechScoreResult } from '@/types'

export const speechApi = {
  mockScore: async (audioBlob: Blob, targetWord: string, childId: string): Promise<SpeechScoreResult> => {
    // TODO: replace with real ASR when available
    const formData = new FormData()
    formData.append('audio', audioBlob, 'recording.webm')
    formData.append('targetWord', targetWord)
    formData.append('childId', childId)
    try {
      const res = await apiClient.post<SpeechScoreResult>('/speech/mock-score', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      return res.data
    } catch {
      // Local mock when backend not available
      const score = Math.floor(Math.random() * 30) + 70
      return {
        score,
        feedback: score >= 90
          ? '太棒了！读得非常清楚！'
          : score >= 75
          ? '读得很好，继续加油！'
          : '再试一次，你可以的！',
        level: score >= 90 ? 'excellent' : score >= 75 ? 'good' : 'try_again',
        supportAsr: false,
        supportTts: false,
        supportPronunciationScore: false,
      }
    }
  },
}
