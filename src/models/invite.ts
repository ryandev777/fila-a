import { hasSeat, markAsTaken, MAX_SEATS, rows } from './seating'

export type Invite = { seatId: string; hostIds: string[] }

const freeSeatsBeside = (hostIds: string[], takenIds: string[]) =>
  markAsTaken(rows, [...hostIds, ...takenIds]).flatMap(({ seats }) =>
    seats
      .filter((seat, index) => {
        const neighbors = [seats[index - 1], seats[index + 1]]
        return !seat.isTaken && neighbors.some((neighbor) => neighbor && hostIds.includes(neighbor.id))
      })
      .map((seat) => seat.id),
  )

export const createInvite = (hostIds: string[], takenIds: string[]): Invite | undefined => {
  const [seatId] = freeSeatsBeside(hostIds, takenIds)
  return seatId ? { seatId, hostIds } : undefined
}

export const writeInvite = ({ seatId, hostIds }: Invite) =>
  `?${new URLSearchParams({ lugar: seatId, com: hostIds.join('-') })}`

export const readInvite = (query: string): Invite | undefined => {
  const params = new URLSearchParams(query)
  const seatId = params.get('lugar') ?? ''
  const hostIds = params.get('com')?.split('-') ?? []
  const isValid =
    hostIds.length <= MAX_SEATS &&
    new Set(hostIds).size === hostIds.length &&
    hostIds.every(hasSeat) &&
    freeSeatsBeside(hostIds, []).includes(seatId)
  return isValid ? { seatId, hostIds } : undefined
}
