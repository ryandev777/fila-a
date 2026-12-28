import type { Seat } from '../../models/seating'
import { StageView } from './StageView'

export type Selection = {
  selectedSeats: Seat[]
  seatNames: string
  total: string
  maxSeats: number
  isFull: boolean
  previewSeat: Seat
}

export const SelectionPanel = ({
  selectedSeats,
  seatNames,
  total,
  maxSeats,
  isFull,
  previewSeat,
}: Selection) => (
  <aside
    id="resumo"
    className="sticky bottom-0 grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-x-3 bg-paper p-3 focus-visible:-outline-offset-3 md:top-0 md:flex md:h-svh md:flex-col md:items-stretch md:gap-3 md:overflow-y-auto md:p-5 xl:p-8"
    aria-label="Resumo do pedido"
    tabIndex={-1}
  >
    <p className="font-display text-lg leading-none font-extrabold italic max-md:hidden">Fila A</p>
    <figure className="contents md:block">
      <div className="row-span-2 row-start-1 h-13 overflow-hidden rounded-md md:aspect-8/5 md:h-auto md:max-h-[34svh] md:w-full">
        <StageView seat={previewSeat} />
      </div>
      <figcaption className={`col-start-2 row-start-2 text-sm md:mt-2 ${isFull ? 'max-md:hidden' : ''}`}>
        Vista da {previewSeat.id}
        <span className="max-md:hidden">, a {previewSeat.distanceInMeters} metros do palco</span>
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
    <p className={`col-span-2 col-start-2 row-start-1 font-semibold ${seatNames ? 'md:hidden' : ''}`}>
      {seatNames || 'Escolha uma poltrona'}
    </p>
    <dl className="col-start-3 row-start-2 md:flex md:items-baseline md:justify-between">
      <dt className="max-md:hidden">Total</dt>
      <dd className="font-display text-lg leading-none font-extrabold italic md:text-xl">{total}</dd>
    </dl>
    <p className={`col-start-2 row-start-2 text-sm ${isFull ? 'md:font-semibold' : 'max-md:hidden'}`}>
      {isFull ? `Limite de ${maxSeats} lugares` : `Até ${maxSeats} lugares por compra`}
    </p>
    <p role="status" className="sr-only">
      {seatNames && `${seatNames}, total ${total}.`}
      {isFull && ` Você chegou ao limite de ${maxSeats} lugares.`}
    </p>
  </aside>
)
