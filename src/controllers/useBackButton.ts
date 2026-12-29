import { useEffect, useEffectEvent, useLayoutEffect } from 'react'

const recordedDepth = () => (typeof history.state === 'number' ? history.state : 0)

export const useBackButton = (depth: number, goBack: () => boolean) => {
  useLayoutEffect(() => {
    const recorded = recordedDepth()
    for (let next = recorded + 1; next <= depth; next++) history.pushState(next, '')
    if (depth < recorded) history.go(depth - recorded)
  }, [depth])

  const followHistory = useEffectEvent(() => {
    const distance = depth - recordedDepth()
    if (distance < 0 || (distance > 0 && !goBack())) history.go(distance)
  })

  useEffect(() => {
    const onPopState = () => followHistory()
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
}
