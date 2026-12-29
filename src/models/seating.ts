import { formatCents } from './money'

export type Seat = {
  id: string
  row: string
  number: number
  priceCents: number
  price: string
  distanceInMeters: number
  offsetFromCenter: number
  isTaken: boolean
}

export type Row = {
  letter: string
  priceCents: number
  price: string
  distanceInMeters: number
  seats: Seat[]
}

type RowPlan = { letter: string; seatCount: number; priceCents: number; taken: number[] }

export const MAX_SEATS = 5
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

export const rows: Row[] = plan.map(({ letter, seatCount, priceCents, taken }, rowIndex) => {
  const shared = {
    priceCents,
    price: formatCents(priceCents),
    distanceInMeters: FIRST_ROW_DISTANCE + rowIndex,
  }
  const seats = Array.from({ length: seatCount }, (_, seatIndex) => {
    const number = seatIndex + 1
    return {
      ...shared,
      id: `${letter}${number}`,
      row: letter,
      number,
      offsetFromCenter: seatIndex - (seatCount - 1) / 2,
      isTaken: taken.includes(number),
    }
  })
  return { ...shared, letter, seats }
})

export const markAsTaken = (map: Row[], seatIds: string[]): Row[] =>
  map.map((row) => ({
    ...row,
    seats: row.seats.map((seat) => (seatIds.includes(seat.id) ? { ...seat, isTaken: true } : seat)),
  }))

const seatsById = new Map(rows.flatMap((row) => row.seats).map((seat) => [seat.id, seat]))

export const hasSeat = (seatId: string) => seatsById.has(seatId)

export const getSeat = (seatId: string) => {
  const seat = seatsById.get(seatId)
  if (!seat) throw new Error(`O lugar ${seatId} não existe na sala`)
  return seat
}

const isAvailable = (seatId: string) => seatsById.get(seatId)?.isTaken === false

export const isValidSelection = (seatIds: string[]) =>
  seatIds.length > 0 &&
  seatIds.length <= MAX_SEATS &&
  new Set(seatIds).size === seatIds.length &&
  seatIds.every(isAvailable)

export const toggleSeat = (selectedIds: string[], seatId: string) => {
  if (selectedIds.includes(seatId)) return selectedIds.filter((id) => id !== seatId)
  if (!isAvailable(seatId) || selectedIds.length >= MAX_SEATS) return selectedIds
  return [...selectedIds, seatId]
}

export const calculateTotalCents = (seatIds: string[]) =>
  seatIds.reduce((total, id) => total + getSeat(id).priceCents, 0)

const list = new Intl.ListFormat('pt-BR')

export const describeSeats = (seatIds: string[]) => list.format(seatIds)

export const describeRows = (seatIds: string[]) => {
  const seats = seatIds.map(getSeat).sort((a, b) => a.number - b.number)
  const text = [...new Set(seatIds.map((id) => getSeat(id).row))]
    .map((row) => {
      const numbers = seats.filter((seat) => seat.row === row).map((seat) => seat.number)
      return `fila ${row}, ${numbers.length > 1 ? 'lugares' : 'lugar'} ${list.format(numbers.map(String))}`
    })
    .join('; ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}
