import { Fragment } from 'react'
import type { Row, Seat } from '../../models/seating'
import { Armchair, type ArmchairState } from './Armchair'
import { ListenButton, type Listening } from './ListenButton'

type SeatMapProps = {
  rows: Row[]
  selectedIds: string[]
  ownIds: string[]
  invitedId: string | undefined
  hostIds: string[]
  isFull: boolean
  previewId: string
  listening: Listening
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

const RIPPLES_MS = [0, 790]
const ROW_DELAY_MS = 230
const GLOW_DELAY_MS = 60

const curve = (offset: number) => ({
  transform: `translateY(calc(var(--seat) * ${offset ** 2 * -0.052})) rotate(${offset * -4.6}deg)`,
})

const bringIntoView = (seat: HTMLElement | null) => seat?.scrollIntoView({ block: 'nearest' })

export const SeatMap = ({
  rows,
  selectedIds,
  ownIds,
  invitedId,
  hostIds,
  isFull,
  previewId,
  listening,
  onToggle,
  onPreview,
}: SeatMapProps) => {
  const stateOf = (seat: Seat): ArmchairState => {
    if (ownIds.includes(seat.id)) return 'mine'
    if (hostIds.includes(seat.id)) return 'host'
    if (seat.isTaken) return 'taken'
    if (selectedIds.includes(seat.id)) return 'chosen'
    return isFull ? 'blocked' : 'free'
  }

  const describeState = (seat: Seat) => {
    if (!seat.isTaken) return seat.price
    if (ownIds.includes(seat.id)) return 'já é seu'
    return hostIds.includes(seat.id) ? 'de quem chamou você' : 'ocupado'
  }

  return (
    <div
      className="relative isolate grid grid-cols-[1.25rem_calc(6*var(--seat))_minmax(0,1.25rem)] items-center justify-center gap-y-[calc(var(--seat)*0.07)] text-center text-paper [--seat:clamp(2.75rem,min(7svh,13cqi),4.5rem)] xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:self-center xl:[--seat:clamp(2.75rem,min(6.9svh,8cqi),4.5rem)]"
      role="group"
      aria-label="Mapa de lugares"
    >
      <a
        className="absolute inset-0 z-20 col-start-2 col-end-3 row-start-1 row-end-2 grid place-content-center rounded-b-[50%_65%] bg-night font-semibold text-light underline underline-offset-4 not-focus:sr-only"
        href="#resumo"
      >
        Pular o mapa
      </a>
      {listening.isPlaying && (
        <div className="absolute inset-0 -z-1 overflow-clip mask-x-from-75% mask-x-to-100% motion-reduce:hidden">
          {RIPPLES_MS.map((delay) => (
            <span
              key={delay}
              className="absolute inset-x-5 top-0 h-[calc(var(--seat)*1.3)] origin-top animate-ripple rounded-b-[50%_65%] border-2 border-t-0 border-light"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </div>
      )}
      <div className="relative col-start-2 grid h-[calc(var(--seat)*1.3)] place-content-center justify-items-center rounded-b-[50%_65%] bg-light font-semibold text-night transition-colors hover:bg-light-deep">
        <p>Palco</p>
        <ListenButton seatId={previewId} {...listening} />
      </div>
      {rows.map((row, index) => (
        <Fragment key={row.letter}>
          {row.price !== rows[index - 1]?.price && (
            <p className="col-start-2 py-[calc(var(--seat)*0.2)] font-semibold">{row.price}</p>
          )}
          <span className="col-start-1 text-sm text-room-text" aria-hidden="true">
            {row.letter}
          </span>
          <div
            className={`col-start-2 flex justify-center ${listening.isPlaying ? 'animate-swell' : ''}`}
            style={{ animationDelay: `${(index + 1) * ROW_DELAY_MS}ms` }}
          >
            {row.seats.map((seat) => (
              <label
                key={seat.id}
                ref={seat.id === invitedId ? bringIntoView : undefined}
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
                {selectedIds.includes(seat.id) && (
                  <span
                    className="absolute -inset-1/8 animate-glow rounded-full bg-light/25"
                    style={{ animationDelay: `${selectedIds.indexOf(seat.id) * GLOW_DELAY_MS}ms` }}
                  />
                )}
                <Armchair state={stateOf(seat)} number={seat.number} />
              </label>
            ))}
          </div>
        </Fragment>
      ))}
    </div>
  )
}
