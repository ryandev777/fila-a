import type { Seat } from './seating'

const MUSICIANS_FROM_CENTER = [-2.4, -0.8, 0.8, 2.4]
const SEAT_WIDTH = 0.6
const FULL_VOLUME_DISTANCE = 2
const BRIGHTEST_CUTOFF = 18000
const DULLING_DISTANCE = 3

export type Hearing = { gain: number; pan: number; cutoff: number }

export const hearFrom = ({
  distanceInMeters,
  offsetFromCenter,
}: Pick<Seat, 'distanceInMeters' | 'offsetFromCenter'>): Hearing[] =>
  MUSICIANS_FROM_CENTER.map((position) => {
    const side = position - offsetFromCenter * SEAT_WIDTH
    const distance = Math.hypot(side, distanceInMeters)
    return {
      gain: FULL_VOLUME_DISTANCE / distance,
      pan: side / distance,
      cutoff: BRIGHTEST_CUTOFF / (1 + distance / DULLING_DISTANCE),
    }
  })
