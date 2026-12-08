import { useEffect, useRef, useState } from 'react'

interface UseSessionTimerOptions {
  onComplete?: (minutes: number) => void
  /** 每分钟回调，用于同步时长到后端 */
  onMinuteTick?: (minutes: number) => void
}

export function useSessionTimer({ onComplete, onMinuteTick }: UseSessionTimerOptions = {}) {
  const [seconds, setSeconds] = useState(0)
  const secondsRef = useRef(0)

  useEffect(() => {
    const interval = setInterval(() => {
      secondsRef.current += 1
      setSeconds(secondsRef.current)
      if (secondsRef.current % 60 === 0) {
        onMinuteTick?.(Math.floor(secondsRef.current / 60))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [onMinuteTick])

  const minutes = Math.floor(seconds / 60)

  const reset = () => {
    secondsRef.current = 0
    setSeconds(0)
  }

  return { seconds, minutes, reset, onComplete }
}
