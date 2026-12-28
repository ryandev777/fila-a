import { useState } from 'react'
import { formatCents } from '../models/money'
import { calculateTotalCents, describeSeats, getSeat, MAX_SEATS, toggleSeat } from '../models/seating'

const FIRST_PREVIEW_ID = 'C4'

export const useSeatSelection = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [previewId, setPreviewId] = useState(FIRST_PREVIEW_ID)
  const selectedSeats = selectedIds.map(getSeat)

  return {
    selectedSeats,
    lastChosenSeat: selectedSeats.at(-1),
    seatNames: describeSeats(selectedIds),
    total: formatCents(calculateTotalCents(selectedIds)),
    maxSeats: MAX_SEATS,
    isFull: selectedIds.length === MAX_SEATS,
    previewSeat: getSeat(previewId),
    toggle: (seatId: string) => setSelectedIds((ids) => toggleSeat(ids, seatId)),
    preview: setPreviewId,
  }
}
