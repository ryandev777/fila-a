import { useState } from 'react'
import { concert } from '../models/concert'
import { readInvite, writeInvite, type Invite } from '../models/invite'
import { describeSeats } from '../models/seating'
import { gaveUp } from './useTicketFile'

const readReceived = () => {
  const invite = readInvite(location.search)
  return invite && { ...invite, hostNames: describeSeats(invite.hostIds) }
}

export const useInvite = () => {
  const [received] = useState(readReceived)
  const [sent, setSent] = useState<{ seatId: string; link: string; isCopied: boolean }>()

  const send = async (invite: Invite) => {
    const { seatId, hostIds } = invite
    const url = new URL(writeInvite(invite), location.href).href
    const text = `Vou ver o ${concert.name} e já tenho ${describeSeats(hostIds)}. A ${seatId}, ao lado, está livre. Vamos?`
    setSent(undefined)
    try {
      if (navigator.share) return await navigator.share({ title: concert.name, text, url })
      await navigator.clipboard.writeText(url)
      setSent({ seatId, link: url, isCopied: true })
    } catch (error) {
      if (!gaveUp(error)) setSent({ seatId, link: url, isCopied: false })
    }
  }

  return { received, sent, send }
}
