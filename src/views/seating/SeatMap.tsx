import { Fragment } from 'react'
import type { Row, Seat } from '../../models/seating'
import { Armchair, type ArmchairState } from './Armchair'

type SeatMapProps = {
  rows: Row[]
  selectedIds: string[]
  ownIds: string[]
  isFull: boolean
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

const curve = (offset: number) => ({
  transform: `translateY(calc(var(--seat) * ${offset ** 2 * -0.052})) rotate(${offset * -4.6}deg)`,
})

export const SeatMap = ({ rows, selectedIds, ownIds, isFull, onToggle, onPreview }: SeatMapProps) => {
  const stateOf = (seat: Seat): ArmchairState => {
    if (seat.isTaken) return ownIds.includes(seat.id) ? 'mine' : 'taken'
    if (selectedIds.includes(seat.id)) return 'chosen'
    return isFull ? 'blocked' : 'free'
  }

  const describeState = (seat: Seat) => {
    if (!seat.isTaken) return seat.price
    return ownIds.includes(seat.id) ? 'já é seu' : 'ocupado'
  }

  return (
    <div
      className="grid grid-cols-[1.25rem_calc(6*var(--seat))_minmax(0,1.25rem)] items-center justify-center gap-y-[calc(var(--seat)*0.07)] text-center text-paper [--seat:clamp(2.75rem,min(7svh,13cqi),4.5rem)] xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:self-center xl:[--seat:clamp(2.75rem,min(6.9svh,8cqi),4.5rem)]"
      role="group"
      aria-label="Mapa de lugares"
    >
      <p className="col-start-2 grid h-[calc(var(--seat)*1.3)] place-items-center rounded-b-[50%_65%] bg-light font-semibold text-night">
        Palco
      </p>
      {rows.map((row, index) => (
        <Fragment key={row.letter}>
          {row.price !== rows[index - 1]?.price && (
            <p className="col-start-2 py-[calc(var(--seat)*0.2)] font-semibold">{row.price}</p>
          )}
          <span className="col-start-1 text-sm text-room-text" aria-hidden="true">
            {row.letter}
          </span>
          <div className="col-start-2 flex justify-center">
            {row.seats.map((seat) => (
              <label
                key={seat.id}
                className="group relative size-(--seat)"
                style={curve(seat.offsetFromCenter)}
                onPointerEnter={() => !seat.isTaken && onPreview(seat.id)}
              >
                <input
                  type="checkbox"
                  className="peer absolute inset-0 z-1 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed aria-disabled:cursor-not-allowed"
                  aria-label={`Fila ${seat.row}, lugar ${seat.number}, ${describeState(seat)}`}
                  aria-disabled={stateOf(seat) === 'blocked'}
                  checked={selectedIds.includes(seat.id)}
                  disabled={seat.isTaken}
                  onChange={() => onToggle(seat.id)}
                  onFocus={() => onPreview(seat.id)}
                />
                <Armchair state={stateOf(seat)} number={seat.number} />
              </label>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  )
}
