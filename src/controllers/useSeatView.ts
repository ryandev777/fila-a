import { useMemo, useState } from 'react'
import {
  describeView,
  fieldOfView,
  fillStalls,
  hall,
  neighborsOf,
  turnGaze,
  viewFrom,
  type SeatMarks,
} from '../models/auditorium'
import type { Row, Seat } from '../models/seating'
import { useMediaQuery } from './useMediaQuery'

type SeatInView = { rows: Row[]; seat: Seat; marks: SeatMarks; isReady: boolean }

export const useSeatView = ({ rows, seat, marks, isReady }: SeatInView) => {
  const isWide = useMediaQuery('(min-width: 45rem)')
  const isStill = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [isOpen, setIsOpen] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const view = useMemo(() => viewFrom(seat), [seat])

  const theater = {
    hall,
    view,
    seats: fillStalls(rows, seat.id, marks),
    isStill,
    lensFor: fieldOfView,
    turnGaze,
    onFail: () => setHasFailed(true),
  }

  return {
    isOpen,
    open: () => {
      setHasFailed(false)
      setIsOpen(true)
    },
    close: () => setIsOpen(false),
    isFree: rows.some((row) => row.seats.some(({ id, isTaken }) => id === seat.id && !isTaken)),
    description: describeView(rows, seat),
    neighbors: neighborsOf(rows, seat),
    theater: isOpen && !hasFailed ? theater : undefined,
    inlineTheater: isWide && isReady && !isOpen && !hasFailed ? theater : undefined,
  }
}
