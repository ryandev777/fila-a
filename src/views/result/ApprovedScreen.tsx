import type { ComponentProps, Ref } from 'react'
import { Button } from '../shared/Button'
import { ScreenTitle } from '../shared/ScreenTitle'
import { Ticket } from './Ticket'

type ApprovedScreenProps = ComponentProps<typeof Ticket> & {
  titleRef: Ref<HTMLHeadingElement>
  onStartOver: () => void
}

export const ApprovedScreen = ({ titleRef, onStartOver, ...ticket }: ApprovedScreenProps) => (
  <main className="mx-auto flex min-h-stage max-w-3xl flex-col justify-center gap-5 p-5 text-paper">
    <div>
      <ScreenTitle ref={titleRef}>Lugares garantidos</ScreenTitle>
      <p className="mt-2">Aprovação simulada, nada foi cobrado.</p>
    </div>
    <Ticket {...ticket} />
    <div className="grid md:justify-start">
      <Button onClick={onStartOver}>Escolher outros lugares</Button>
    </div>
  </main>
)
