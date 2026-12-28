import { useEffect, useRef, useState } from 'react'
import { playQuartet, type QuartetPlayer } from '../models/quartetPlayer'
import type { Seat } from '../models/seating'

export const useListening = (seat: Seat) => {
  const player = useRef<QuartetPlayer>(undefined)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => player.current?.moveTo(seat), [seat])
  useEffect(() => () => player.current?.stop(), [])

  const stop = () => {
    player.current?.stop()
    player.current = undefined
    setIsPlaying(false)
  }

  return {
    isPlaying,
    stop,
    toggle: () => {
      if (player.current) return stop()
      player.current = playQuartet(seat)
      setIsPlaying(true)
    },
  }
}
