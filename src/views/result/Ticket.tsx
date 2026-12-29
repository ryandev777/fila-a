import { QRCodeSVG } from 'qrcode.react'
import { useRef } from 'react'
import type { TicketDetails } from '../../models/visitors'
import { StagePoster } from '../seating/StagePoster'
import { TextButton } from '../shared/TextButton'
import { InviteSender, type Inviter } from './InviteSender'

type Deliver = (ticket: TicketDetails, article: HTMLElement) => Promise<void>

export type TicketFile = {
  canShare: boolean
  failedId: string | undefined
  onDownload: Deliver
  onShare: Deliver
}

type TicketProps = { ticket: TicketDetails; file: TicketFile; inviter: Inviter; transitionName?: string }

const hole = 'absolute -top-3 size-6 rounded-full bg-room'

export const Ticket = ({ ticket, file, inviter, transitionName }: TicketProps) => {
  const { concert } = ticket
  const articleRef = useRef<HTMLElement>(null)
  const send = (deliver: Deliver) => {
    if (articleRef.current) void deliver(ticket, articleRef.current)
  }

  return (
    <div className="grid gap-3">
      <article
        ref={articleRef}
        className="grid overflow-hidden rounded-md bg-paper text-night md:grid-cols-[minmax(0,1fr)_16rem]"
        aria-label="Ingresso"
      >
        <StagePoster
          className="aspect-4/3"
          concertName={concert.name}
          seat={ticket.seat}
          isBowing
          transitionName={transitionName}
        />
        <div className="flex flex-col p-5 max-md:pb-3">
          <p className="font-display text-lg leading-tight font-extrabold italic">{concert.date}</p>
          <p className="mt-1 text-sm">{concert.doors}</p>
          <p className="mt-4 font-semibold">{concert.venue}</p>
          <address className="text-sm not-italic">
            <p>{concert.address}</p>
            <p>{concert.district}</p>
            <p>{concert.city}</p>
          </address>
          <p className="mt-4 font-semibold wrap-anywhere">{ticket.holder}</p>
          <p className="text-sm">Valor pago: {ticket.total}</p>
          <div className="mt-auto flex flex-wrap gap-x-5 pt-3 md:-mb-3 md:flex-col md:items-start">
            <TextButton onClick={() => send(file.onDownload)}>Baixar PDF</TextButton>
            {file.canShare && <TextButton onClick={() => send(file.onShare)}>Compartilhar PDF</TextButton>}
          </div>
          {file.failedId === ticket.id && (
            <p role="alert" className="mt-2 text-sm font-semibold text-velvet-deep">
              Não deu para gerar o PDF. Faça uma captura de tela.
            </p>
          )}
        </div>
        <div className="relative grid gap-5 border-t-2 border-dashed border-room bg-light p-5 md:col-span-2 md:grid-cols-[minmax(0,1fr)_auto]">
          <span className={`${hole} -left-3`} />
          <span className={`${hole} -right-3`} />
          <div className="flex flex-col justify-between gap-2">
            <p className="font-display text-display leading-none font-extrabold italic">{ticket.seatNames}</p>
            <div>
              <p className="font-semibold">{ticket.seatDetails}</p>
              <p className="text-sm">
                Código {ticket.code}
                <br />
                Ingresso de demonstração, não vale entrada
              </p>
            </div>
          </div>
          <QRCodeSVG
            className="size-48 max-w-full justify-self-center md:size-32"
            value={ticket.qrCode}
            title="QR Code do ingresso"
            fgColor="currentColor"
            bgColor="transparent"
          />
        </div>
      </article>
      {ticket.invite && <InviteSender {...inviter} invite={ticket.invite} />}
    </div>
  )
}
