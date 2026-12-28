export type Seat = {
  id: string
  row: string
  number: number
  priceCents: number
  isTaken: boolean
}

export type Row = {
  letter: string
  priceCents: number
  distanceInMeters: number
  seats: Seat[]
}

type RowPlan = { letter: string; seatCount: number; priceCents: number; taken: number[] }

const MAX_SEATS = 5
const FIRST_ROW_DISTANCE = 2

const plan: RowPlan[] = [
  { letter: 'A', seatCount: 4, priceCents: 9000, taken: [2, 3] },
  { letter: 'B', seatCount: 5, priceCents: 9000, taken: [1] },
  { letter: 'C', seatCount: 6, priceCents: 9000, taken: [2] },
  { letter: 'D', seatCount: 5, priceCents: 7000, taken: [3, 4] },
  { letter: 'E', seatCount: 6, priceCents: 7000, taken: [6] },
  { letter: 'F', seatCount: 5, priceCents: 7000, taken: [1, 2] },
  { letter: 'G', seatCount: 6, priceCents: 5000, taken: [4] },
  { letter: 'H', seatCount: 5, priceCents: 5000, taken: [] },
]

export const rows: Row[] = plan.map(({ letter, seatCount, priceCents, taken }, index) => ({
  letter,
  priceCents,
  distanceInMeters: FIRST_ROW_DISTANCE + index,
  seats: Array.from({ length: seatCount }, (_, seatIndex) => {
    const number = seatIndex + 1
    return { id: `${letter}${number}`, row: letter, number, priceCents, isTaken: taken.includes(number) }
  }),
}))

const seatsById = new Map(rows.flatMap((row) => row.seats).map((seat) => [seat.id, seat]))

const isAvailable = (seatId: string) => seatsById.get(seatId)?.isTaken === false

export const toggleSeat = (selectedIds: string[], seatId: string) => {
  if (selectedIds.includes(seatId)) return selectedIds.filter((id) => id !== seatId)
  if (!isAvailable(seatId) || selectedIds.length >= MAX_SEATS) return selectedIds
  return [...selectedIds, seatId]
}

export const calculateTotalCents = (seatIds: string[]) =>
  seatIds.reduce((total, id) => total + (seatsById.get(id)?.priceCents ?? 0), 0)
