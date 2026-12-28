import { ViewTransition } from 'react'
import type { Seat } from '../../models/seating'
import { Brand } from '../shared/Brand'
import { Button } from '../shared/Button'
import { Total } from '../shared/Total'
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
  isPlaying,
  isOpening,
  onContinue,
}: SelectionPanelProps) => (
  <aside
    id="resumo"
    className="sticky bottom-0 grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 bg-paper p-3 focus-visible:-outline-offset-3 md:top-notice md:flex md:h-stage md:flex-col md:items-stretch md:gap-3 md:overflow-y-auto md:p-5 xl:p-8"
    aria-label="Resumo do pedido"
    tabIndex={-1}
  >
    <Brand />
    <figure className="contents md:block">
      <ViewTransition name="stage">
        <div className="row-span-2 row-start-1 h-13 overflow-hidden rounded-md md:aspect-8/5 md:h-auto md:max-h-[34svh] md:w-full">
          <StageView seat={previewSeat} isPlaying={isPlaying} isOpening={isOpening} />
        </div>
      </ViewTransition>
      <figcaption className="mt-2 text-sm max-md:hidden">
        Vista da {previewSeat.id}, a {previewSeat.distanceInMeters} metros do palco
      </figcaption>
    </figure>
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
    <p className={`col-start-2 row-start-1 font-semibold max-md:text-sm ${seatNames ? 'md:hidden' : ''}`}>
      {seatNames || 'Escolha uma poltrona'}
    </p>
    <div className="col-start-2 row-start-2">
      <Total total={total} />
    </div>
    <p
      className={`text-sm max-md:absolute max-md:inset-x-0 max-md:bottom-full max-md:bg-light max-md:px-3 max-md:py-1 ${isFull ? 'font-semibold' : 'max-md:hidden'}`}
    >
      {isFull ? `Limite de ${maxSeats} lugares por compra` : `Até ${maxSeats} lugares por compra`}
    </p>
    <div className="col-start-3 row-span-2 row-start-1 grid">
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
