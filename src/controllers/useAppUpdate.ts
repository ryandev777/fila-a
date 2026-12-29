import { useEffect, useState } from 'react'
import { applyUpdate, watchUpdates } from '../models/appUpdate'

export const useAppUpdate = () => {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if (import.meta.env.PROD) return watchUpdates(() => setIsReady(true))
  }, [])

  return { isReady, apply: () => void applyUpdate(), dismiss: () => setIsReady(false) }
}
