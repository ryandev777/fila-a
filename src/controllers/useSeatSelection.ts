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

export const useSeatSelection = () => {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [boughtIds, setBoughtIds] = useState<string[]>([])
  const [previewId, setPreviewId] = useState(FIRST_PREVIEW_ID)
  const selectedSeats = selectedIds.map(getSeat)

  return {
    rows: markAsTaken(rows, boughtIds),
    selectedSeats,
    lastChosenSeat: selectedSeats.at(-1),
    seatNames: describeSeats(selectedIds),
    total: formatCents(calculateTotalCents(selectedIds)),
    maxSeats: MAX_SEATS,
    isFull: selectedIds.length === MAX_SEATS,
    previewSeat: getSeat(previewId),
    toggle: (seatId: string) => setSelectedIds((ids) => toggleSeat(ids, seatId)),
    preview: setPreviewId,
    startOver: (wereBought: boolean) =>
      startTransition(() => {
        if (wereBought) setBoughtIds((ids) => [...ids, ...selectedIds])
        setSelectedIds([])
      }),
  }
}
