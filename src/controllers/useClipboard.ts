import { useState } from 'react'

export const useClipboard = (text = '') => {
  const [last, setLast] = useState<{ text: string; status: 'copied' | 'failed' }>()

  return {
    status: last?.text === text ? last.status : undefined,
    copy: async () => {
      try {
        await navigator.clipboard.writeText(text)
        setLast({ text, status: 'copied' })
      } catch {
        setLast({ text, status: 'failed' })
      }
    },
  }
}
