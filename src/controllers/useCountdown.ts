import { useEffect, useRef, useState } from 'react'

const TICK_MS = 250

export const useCountdown = () => {
  const endsAt = useRef(0)
  const [seconds, setSeconds] = useState(0)
  const isCounting = seconds > 0

  useEffect(() => {
    if (!isCounting) return
    const timer = setInterval(
      () => setSeconds(Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000))),
      TICK_MS,
    )
    return () => clearInterval(timer)
  }, [isCounting])

  return {
    seconds,
    isActive: () => Date.now() < endsAt.current,
    start: (duration: number) => {
      endsAt.current = Date.now() + duration * 1000
      setSeconds(duration)
    },
  }
}
