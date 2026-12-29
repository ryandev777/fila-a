import type { ComponentProps, Ref } from 'react'
import type { TicketDetails } from '../../models/visitors'
import type { Inviter } from '../result/InviteSender'
import { Ticket, type TicketFile } from '../result/Ticket'
import { ScreenTitle } from '../shared/ScreenTitle'
import { TextButton } from '../shared/TextButton'
import { History } from './History'
import { VisitorSeats } from './VisitorSeats'

type TicketsScreenProps = ComponentProps<typeof VisitorSeats> & {
  titleRef: Ref<HTMLHeadingElement>
  tickets: TicketDetails[]
  history: TicketDetails[]
  file: TicketFile
  inviter: Inviter
  onClose: () => void
}

export const TicketsScreen = ({
  titleRef,
  tickets,
  history,
  file,
  inviter,
  onClose,
  ...people
}: TicketsScreenProps) => (
  <main className="mx-auto grid min-h-stage max-w-3xl content-start gap-8 p-5 text-paper xl:max-w-7xl xl:grid-cols-[minmax(0,48rem)_minmax(0,1fr)] xl:grid-rows-[auto_auto_1fr] xl:gap-x-12 xl:p-8">
    <div className="flex items-center justify-between gap-3 xl:col-span-full">
      <ScreenTitle ref={titleRef} level="h1">
        Meus ingressos
      </ScreenTitle>
      <TextButton onClick={onClose}>Voltar à compra</TextButton>
    </div>
    <VisitorSeats {...people} />
    <div className="grid content-start gap-5 xl:col-start-1 xl:row-span-2 xl:row-start-2">
      {tickets.map((ticket) => (
        <Ticket key={ticket.id} ticket={ticket} file={file} inviter={inviter} />
      ))}
      {!tickets.length && (
        <p className="rounded-md border-2 border-dashed border-room-line p-5">
          Nenhum ingresso para este show. Escolha uma poltrona e o seu aparece aqui.
        </p>
      )}
    </div>
    {history.length > 0 && <History purchases={history} />}
  </main>
)
