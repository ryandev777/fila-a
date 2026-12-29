import type { Ref } from 'react'
import type { TicketDetails } from '../../models/visitors'
import { Button } from '../shared/Button'
import { ScreenTitle } from '../shared/ScreenTitle'
import type { Inviter } from './InviteSender'
import { Ticket, type TicketFile } from './Ticket'

type ApprovedScreenProps = {
  titleRef: Ref<HTMLHeadingElement>
  ticket: TicketDetails
  file: TicketFile
  inviter: Inviter
  onStartOver: () => void
}

export const ApprovedScreen = ({ titleRef, ticket, file, inviter, onStartOver }: ApprovedScreenProps) => (
  <main className="mx-auto flex min-h-stage max-w-3xl flex-col justify-center gap-5 p-5 text-paper xl:group-data-open/shop:mr-8">
    <div>
      <ScreenTitle ref={titleRef}>Lugares garantidos</ScreenTitle>
      <p className="mt-2">Aprovação simulada, nada foi cobrado.</p>
    </div>
    <Ticket ticket={ticket} file={file} inviter={inviter} transitionName="stage" />
    <div className="grid md:justify-start">
      <Button onClick={onStartOver}>Escolher outros lugares</Button>
    </div>
  </main>
)
