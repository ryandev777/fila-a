import { useState } from 'react'
import { drawTicket } from '../models/ticketImage'
import type { TicketDetails } from '../models/visitors'

const DOWNLOAD_GRACE_MS = 1000

const acceptsImages = () => {
  const sample = new File([], 'ingresso.png', { type: 'image/png' })
  return 'canShare' in navigator && navigator.canShare({ files: [sample] })
}

const save = (image: File) => {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(image)
  link.download = image.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), DOWNLOAD_GRACE_MS)
}

const share = (image: File, ticket: TicketDetails) =>
  navigator.share({ files: [image], title: `Ingresso para ${ticket.concert.name}` })

const gaveUp = (error: unknown) => error instanceof DOMException && error.name === 'AbortError'

export const useTicketFile = () => {
  const [canShare] = useState(acceptsImages)
  const [failedId, setFailedId] = useState<string>()

  const deliver =
    (send: (image: File, ticket: TicketDetails) => void | Promise<void>) =>
    async (ticket: TicketDetails, article: HTMLElement) => {
      setFailedId(undefined)
      try {
        await send(await drawTicket(ticket, article), ticket)
      } catch (error) {
        if (!gaveUp(error)) setFailedId(ticket.id)
      }
    }

  return { canShare, failedId, onDownload: deliver(save), onShare: deliver(share) }
}
