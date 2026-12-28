import { useEffect, useState } from 'react'

const OPENING_MS = 2000

export const useOpening = () => {
  const [isOpening, setIsOpening] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsOpening(false), OPENING_MS)
    return () => clearTimeout(timer)
  }, [])

  return isOpening
}
