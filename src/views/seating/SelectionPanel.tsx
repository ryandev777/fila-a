import { ViewTransition } from 'react'
import type { Seat } from '../../models/seating'
import { Brand } from '../shared/Brand'
import { Button } from '../shared/Button'
import { Total } from '../shared/Total'
import { TheaterLayer } from '../theater/TheaterLayer'
import type { SeatInView } from './SeatViewDialog'
import { StageView } from './StageView'

export type Selection = {
  selectedSeats: Seat[]
  seatNames: string
  total: string
  maxSeats: number
  isFull: boolean
  previewSeat: Seat
}

type SelectionPanelProps = Selection & {
  view: SeatInView
  isPlaying: boolean
  isOpening: boolean
  onContinue: () => void
}

export const SelectionPanel = ({
  selectedSeats,
  seatNames,
  total,
  maxSeats,
  isFull,
  previewSeat,
  view,
  isPlaying,
  isOpening,
  onContinue,
}: SelectionPanelProps) => (
  <aside
    id="resumo"
    className="sticky bottom-0 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 bg-paper px-3 pb-bar-bottom focus-visible:-outline-offset-3 md:top-notice md:flex md:h-stage md:flex-col md:items-stretch md:gap-3 md:overflow-y-auto md:p-5 xl:p-8"
    aria-label="Resumo do pedido"
    tabIndex={-1}
  >
    <Brand />
    <div className="relative col-span-full -mx-3 mb-2 flex h-14 items-center bg-night text-light md:m-0 md:block md:h-auto md:bg-transparent md:text-night">
      <figure className="order-last ml-auto h-full w-[45%] md:h-auto md:w-full">
        <ViewTransition name="stage">
          <div className="relative h-full overflow-hidden max-md:[&>svg]:h-[135%] md:aspect-8/5 md:h-auto md:max-h-[34svh] md:w-full md:rounded-md">
            <StageView seat={previewSeat} isPlaying={isPlaying} isOpening={isOpening} />
            <TheaterLayer theater={view.inlineTheater} isPlaying={isPlaying} />
          </div>
        </ViewTransition>
        <figcaption className="mt-2 text-sm max-md:hidden">
          Vista da {previewSeat.id}, a {previewSeat.distanceInMeters} metros do palco
        </figcaption>
      </figure>
      <button
        type="button"
        className="flex min-h-11 cursor-pointer items-center gap-2 pl-3 font-semibold underline-offset-4 after:absolute after:inset-0 focus-visible:-outline-offset-3 md:pl-0 md:underline md:after:hidden"
        onClick={view.open}
      >
        <svg className="size-5 fill-current" viewBox="0 0 12 12" aria-hidden="true">
          <path
            d="M6 2.3C3.2 2.3 1.1 4 .2 6c.9 2 3 3.7 5.8 3.7S10.9 8 11.8 6C10.9 4 8.8 2.3 6 2.3ZM6 3.9a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z"
            fillRule="evenodd"
          />
        </svg>
        Ver do seu lugar
      </button>
    </div>
    <ul className="mt-auto max-md:hidden">
      {selectedSeats.map((seat) => (
        <li key={seat.id} className="flex items-baseline justify-between border-t border-mist py-2">
          <span>
            Fila {seat.row}, lugar {seat.number}
          </span>
          <span>{seat.price}</span>
        </li>
      ))}
    </ul>
    <p className={`font-semibold max-md:text-sm ${seatNames ? 'md:hidden' : ''}`}>
      {seatNames || 'Escolha uma poltrona'}
    </p>
    <div className="col-start-1">
      <Total total={total} />
    </div>
    <p
      className={`text-sm max-md:absolute max-md:inset-x-0 max-md:bottom-full max-md:bg-light max-md:px-3 max-md:py-1 ${isFull ? 'font-semibold' : 'max-md:hidden'}`}
    >
      {isFull ? `Limite de ${maxSeats} lugares por compra` : `Até ${maxSeats} lugares por compra`}
    </p>
    <div className="col-start-2 row-span-2 row-start-2 grid bg-paper md:sticky md:-bottom-5 md:-mb-5 md:pb-[max(1.25rem,var(--spacing-edge-bottom))] xl:-bottom-8 xl:-mb-8 xl:pb-8">
      <Button disabled={!seatNames} onClick={onContinue}>
        Continuar
      </Button>
    </div>
    <p role="status" className="sr-only">
      {seatNames && `${seatNames}, total ${total}.`}
      {isFull && ` Você chegou ao limite de ${maxSeats} lugares.`}
    </p>
  </aside>
)
