import type { Row, Seat } from './seating'
import { rows } from './seating'

const prices = rows.map((row) => row.priceCents)

export const seatPriceRange = { min: Math.min(...prices), max: Math.max(...prices) }

const distanceFromBest = (group: Seat[]) =>
  group.reduce((sum, seat) => sum + seat.distanceInMeters + Math.abs(seat.offsetFromCenter), 0)

const nearestFirst = (a: Seat[], b: Seat[]) => distanceFromBest(a) - distanceFromBest(b)

export const findSeatsTogether = (map: Row[], count: number, seatBudgetCents: number) =>
  map
    .filter((row) => row.priceCents <= seatBudgetCents)
    .flatMap(({ seats }) =>
      seats
        .map((_, start) => seats.slice(start, start + count))
        .filter((group) => group.length === count && group.every((seat) => !seat.isTaken))
        .sort(nearestFirst)
        .slice(0, 1),
    )
    .sort(nearestFirst)
    .map((group) => group.map((seat) => seat.id))
