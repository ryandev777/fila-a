import { useEffect, useState } from 'react'

type InstallOffer = Event & { prompt: () => Promise<unknown> }

export const useInstall = () => {
  const [offer, setOffer] = useState<InstallOffer>()
  const dismiss = () => setOffer(undefined)

  useEffect(() => {
    const keep = (event: Event) => {
      event.preventDefault()
      setOffer(event as InstallOffer)
    }
    const forget = () => setOffer(undefined)
    window.addEventListener('beforeinstallprompt', keep)
    window.addEventListener('appinstalled', forget)
    return () => {
      window.removeEventListener('beforeinstallprompt', keep)
      window.removeEventListener('appinstalled', forget)
    }
  }, [])

  return {
    isOffered: Boolean(offer),
    accept: () => {
      void offer?.prompt()
      dismiss()
    },
    dismiss,
  }
}
