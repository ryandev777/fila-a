import { startTransition, useLayoutEffect, useRef, useState } from 'react'

type Step = 'seats' | 'customer' | 'review'

export const useStep = () => {
  const [step, setStep] = useState<Step>('seats')
  const titleRef = useRef<HTMLHeadingElement>(null)
  const shownStep = useRef(step)

  useLayoutEffect(() => {
    if (shownStep.current === step) return
    shownStep.current = step
    document.documentElement.scrollTop = 0
    titleRef.current?.focus({ preventScroll: true })
  }, [step])

  return { step, titleRef, goTo: (next: Step) => startTransition(() => setStep(next)) }
}
