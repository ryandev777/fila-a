import { useLayoutEffect, useRef } from 'react'

export const useScreenFocus = (screen: string) => {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const shownScreen = useRef(screen)

  useLayoutEffect(() => {
    if (shownScreen.current === screen) return
    shownScreen.current = screen
    document.documentElement.scrollTop = 0
    titleRef.current?.focus({ preventScroll: true })
  }, [screen])

  return titleRef
}
