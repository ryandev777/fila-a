import type { Row, Seat } from './seating'

export type Point = [x: number, y: number, z: number]
export type Gaze = { yaw: number; pitch: number }
export type SeatView = Gaze & { eye: Point }
export type SeatPlace = { position: Point; turn: number }
export type SeatMarks = { selectedIds: string[]; ownIds: string[]; hostIds: string[] }
export type Sitter = 'stranger' | 'self' | 'host'
export type Stall = SeatPlace & { id: string; isChosen: boolean; sitter: Sitter | undefined }

export const hall = {
  stageHeight: 0.8,
  musicians: [-2.4, -0.8, 0.8, 2.4],
  musiciansDepth: 1.2,
  firstRow: 2,
  rise: 0.18,
}

export type HallPlan = typeof hall

export const SEAT_WIDTH = 0.6
export const HEAD_HEIGHT = 1.2
export const AHEAD: Gaze = { yaw: 0, pitch: 0 }

const EYE_HEIGHT = 1.15
const CURVE = 0.03
const CHEST_HEIGHT = 1.1
const CENTER_WIDTH = 0.5

const toRadians = (degrees: number) => (degrees * Math.PI) / 180

const TURN_PER_SEAT = toRadians(4.6)
const FARTHEST_GAZE = { yaw: toRadians(60), pitch: toRadians(25) }
const HALF_WIDTH_OF_VIEW = toRadians(33)
const TALLEST_VIEW = 80

export const placeSeat = ({ distanceInMeters, offsetFromCenter: offset }: Seat): SeatPlace => ({
  position: [
    offset * SEAT_WIDTH,
    (distanceInMeters - hall.firstRow) * hall.rise,
    distanceInMeters - offset ** 2 * CURVE,
  ],
  turn: offset * TURN_PER_SEAT,
})

const sitterIn = ({ id, isTaken }: Seat, { ownIds, hostIds }: SeatMarks): Sitter | undefined => {
  if (ownIds.includes(id)) return 'self'
  if (hostIds.includes(id)) return 'host'
  return isTaken ? 'stranger' : undefined
}

export const fillStalls = (rows: Row[], viewedId: string, marks: SeatMarks): Stall[] =>
  rows
    .flatMap((row) => row.seats)
    .filter((seat) => seat.id !== viewedId)
    .map((seat) => ({
      ...placeSeat(seat),
      id: seat.id,
      isChosen: marks.selectedIds.includes(seat.id),
      sitter: sitterIn(seat, marks),
    }))

export const viewFrom = (seat: Seat): SeatView => {
  const [x, floor, z] = placeSeat(seat).position
  const eye: Point = [x, floor + EYE_HEIGHT, z]
  const distance = Math.hypot(x, z + hall.musiciansDepth)
  return {
    eye,
    yaw: Math.atan2(x, z + hall.musiciansDepth),
    pitch: Math.atan2(hall.stageHeight + CHEST_HEIGHT - eye[1], distance),
  }
}

const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value))

export const turnGaze = (gaze: Gaze, change: Gaze): Gaze => ({
  yaw: clamp(gaze.yaw + change.yaw, FARTHEST_GAZE.yaw),
  pitch: clamp(gaze.pitch + change.pitch, FARTHEST_GAZE.pitch),
})

export const fieldOfView = (aspect: number) => {
  const height = 2 * Math.atan(Math.tan(HALF_WIDTH_OF_VIEW) / aspect)
  return Math.min(TALLEST_VIEW, (height * 180) / Math.PI)
}

const nearestFree = (seats: Seat[], offset: number) => {
  const gap = (seat: Seat) => Math.abs(seat.offsetFromCenter - offset)
  return seats
    .filter((seat) => !seat.isTaken)
    .reduce<Seat | undefined>((best, seat) => (best && gap(best) <= gap(seat) ? best : seat), undefined)
}

export const neighborsOf = (rows: Row[], { row, offsetFromCenter: offset }: Seat) => {
  const index = rows.findIndex(({ letter }) => letter === row)
  const seats = rows[index]?.seats ?? []
  const nearestRow = (candidates: Row[]) =>
    candidates.map((candidate) => nearestFree(candidate.seats, offset)).find(Boolean)
  return {
    left: nearestFree(
      seats.filter((seat) => seat.offsetFromCenter < offset),
      offset,
    ),
    right: nearestFree(
      seats.filter((seat) => seat.offsetFromCenter > offset),
      offset,
    ),
    front: nearestRow(rows.slice(0, index).reverse()),
    back: nearestRow(rows.slice(index + 1)),
  }
}

export type Neighbors = ReturnType<typeof neighborsOf>

const count = (amount: number, one: string, many: string) => `${amount} ${amount === 1 ? one : many}`

const describeSide = (offset: number) => {
  if (Math.abs(offset) <= CENTER_WIDTH) return 'bem no centro'
  return offset < 0 ? 'à esquerda do centro' : 'à direita do centro'
}

export const describeView = (rows: Row[], seat: Seat) => {
  const ahead = rows.slice(
    0,
    rows.findIndex(({ letter }) => letter === seat.row),
  )
  const people = ahead.flatMap((row) => row.seats).filter(({ isTaken }) => isTaken).length
  const place = `${ahead.length ? `Fila ${seat.row}` : 'Primeira fila'}, a ${seat.distanceInMeters} metros do palco`
  const crowd = ahead.length
    ? `Há ${count(ahead.length, 'fila', 'filas')} na sua frente, com ${count(people, 'pessoa', 'pessoas')}`
    : 'Ninguém na sua frente'
  return `${place}, ${describeSide(seat.offsetFromCenter)}. ${crowd}.`
}
