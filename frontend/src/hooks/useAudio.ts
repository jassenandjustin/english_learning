import { useCallback, useState } from 'react'
import { playAudio, stopAudio } from '@/utils/audio'

export function useAudio() {
  const [isPlaying, setIsPlaying] = useState(false)

  const play = useCallback(async (url: string) => {
    setIsPlaying(true)
    try {
      await playAudio(url)
    } finally {
      setIsPlaying(false)
    }
  }, [])

  const stop = useCallback(() => {
    stopAudio()
    setIsPlaying(false)
  }, [])

  return { play, stop, isPlaying }
}
