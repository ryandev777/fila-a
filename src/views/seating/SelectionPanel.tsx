import type { Seat } from '../../models/seating'
import styles from './SelectionPanel.module.css'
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
  <aside id="resumo" className={styles.panel} aria-label="Resumo do pedido" tabIndex={-1} data-full={isFull}>
    <p className={styles.brand}>Fila A</p>
    <figure className={styles.preview}>
      <div className={styles.view}>
        <StageView seat={previewSeat} />
      </div>
      <figcaption className={styles.caption}>
        Vista da {previewSeat.id}
        <span className={styles.distance}>, a {previewSeat.distanceInMeters} metros do palco</span>
      </figcaption>
    </figure>
    <ul className={styles.seats}>
      {selectedSeats.map((seat) => (
        <li key={seat.id} className={styles.seat}>
          <span>
            Fila {seat.row}, lugar {seat.number}
          </span>
          <span>{seat.price}</span>
        </li>
      ))}
    </ul>
    <p className={styles.names}>{seatNames || 'Escolha uma poltrona'}</p>
    <dl className={styles.total}>
      <dt>Total</dt>
      <dd>{total}</dd>
    </dl>
    <p className={styles.limit}>
      {isFull ? `Limite de ${maxSeats} lugares` : `Até ${maxSeats} lugares por compra`}
    </p>
    <p role="status" className="visually-hidden">
      {seatNames && `${seatNames}, total ${total}.`}
      {isFull && ` Você chegou ao limite de ${maxSeats} lugares.`}
    </p>
  </aside>
)
