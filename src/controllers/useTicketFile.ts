import { useState } from 'react'
import { createTicketPdf } from '../models/ticketPdf'
import type { TicketDetails } from '../models/visitors'

const DOWNLOAD_GRACE_MS = 1000

const acceptsPdf = () => {
  const sample = new File([], 'ingresso.pdf', { type: 'application/pdf' })
  return 'canShare' in navigator && navigator.canShare({ files: [sample] })
}

const save = (pdf: File) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(pdf)
  link.download = pdf.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), DOWNLOAD_GRACE_MS)
}

const share = (pdf: File, ticket: TicketDetails) =>
  navigator.share({ files: [pdf], title: `Ingresso para ${ticket.concert.name}` })

export const gaveUp = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

export const useTicketFile = () => {
  const [canShare] = useState(acceptsPdf)
  const [failedId, setFailedId] = useState<string>()

  const deliver =
    (send: (pdf: File, ticket: TicketDetails) => void | Promise<void>) =>
    async (ticket: TicketDetails, article: HTMLElement) => {
      setFailedId(undefined)
      try {
        await send(await createTicketPdf(ticket, article), ticket)
      } catch (error) {
        if (!gaveUp(error)) setFailedId(ticket.id)
      }
    }

  return { canShare, failedId, onDownload: deliver(save), onShare: deliver(share) }
}
