import { useEffect, useState } from 'react'

export const useConnection = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const check = ({ type }: Event) => setIsOffline(type === 'offline')
    window.addEventListener('offline', check)
    window.addEventListener('online', check)
    return () => {
      window.removeEventListener('offline', check)
      window.removeEventListener('online', check)
    }
  }, [])

  return { isOffline, dismiss: () => setIsOffline(false) }
}
