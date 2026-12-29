import { startTransition, useState } from 'react'
import { formatCents } from '../models/money'
import {
  calculateTotalCents,
  describeSeats,
  getSeat,
  markAsTaken,
  MAX_SEATS,
  rows,
  toggleSeat,
} from '../models/seating'

const FIRST_PREVIEW_ID = 'C4'

export const useSeatSelection = (takenIds: string[], invitedId: string | undefined) => {
  const [selectedIds, setSelectedIds] = useState(invitedId ? [invitedId] : [])
  const [previewId, setPreviewId] = useState(invitedId ?? FIRST_PREVIEW_ID)
  const selectedSeats = selectedIds.map(getSeat)

  return {
    rows: markAsTaken(rows, takenIds),
    selectedSeats,
    lastChosenSeat: selectedSeats.at(-1),
    seatNames: describeSeats(selectedIds),
    total: formatCents(calculateTotalCents(selectedIds)),
    maxSeats: MAX_SEATS,
    isFull: selectedIds.length === MAX_SEATS,
    previewSeat: getSeat(previewId),
    toggle: (seatId: string) => setSelectedIds((ids) => toggleSeat(ids, seatId)),
    choose: (seatIds: string[]) => {
      setSelectedIds(seatIds)
      setPreviewId((id) => seatIds[Math.floor((seatIds.length - 1) / 2)] ?? id)
    },
    preview: setPreviewId,
    startOver: () => startTransition(() => setSelectedIds([])),
  }
}
