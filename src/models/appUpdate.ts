const ignoreFailure = () => undefined

export const watchUpdates = (onReady: () => void) => {
  const listening = new AbortController()
  const { signal } = listening

  const start = async ({ serviceWorker }: Navigator) => {
    const registration = await serviceWorker.register('/sw.js', { updateViaCache: 'none' })
    const report = () => {
      if (registration.waiting && serviceWorker.controller) onReady()
    }
    const follow = () => registration.installing?.addEventListener('statechange', report, { signal })
    const lookForUpdate = () => {
      if (document.visibilityState === 'visible') registration.update().catch(ignoreFailure)
    }

    report()
    follow()
    registration.addEventListener('updatefound', follow, { signal })
    document.addEventListener('visibilitychange', lookForUpdate, { signal })
  }

  if ('serviceWorker' in navigator) start(navigator).catch(ignoreFailure)
  return () => listening.abort()
}

export const applyUpdate = async () => {
  const { serviceWorker } = navigator
  const registration = await serviceWorker.getRegistration()
  if (!registration?.waiting) return location.reload()
  serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true })
  registration.waiting.postMessage({ type: 'SKIP_WAITING' })
}
