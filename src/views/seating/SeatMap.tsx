import { Fragment, type CSSProperties } from 'react'
import type { Row, Seat } from '../../models/seating'
import { Armchair, type ArmchairState } from './Armchair'
import styles from './SeatMap.module.css'

type SeatMapProps = {
  rows: Row[]
  selectedIds: string[]
  isFull: boolean
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

export const SeatMap = ({ rows, selectedIds, isFull, onToggle, onPreview }: SeatMapProps) => {
  const stateOf = (seat: Seat): ArmchairState => {
    if (seat.isTaken) return 'taken'
    if (selectedIds.includes(seat.id)) return 'chosen'
    return isFull ? 'blocked' : 'free'
  }

  return (
    <div className={styles.map} role="group" aria-label="Mapa de lugares">
      <p className={styles.stage}>Palco</p>
      {rows.map((row, index) => (
        <Fragment key={row.letter}>
          {row.price !== rows[index - 1]?.price && <p className={styles.price}>{row.price}</p>}
          <span className={styles.letter} aria-hidden="true">
            {row.letter}
          </span>
          <div className={styles.row}>
            {row.seats.map((seat) => (
              <label
                key={seat.id}
                className={styles.seat}
                style={{ '--offset': seat.offsetFromCenter } as CSSProperties}
                onPointerEnter={() => !seat.isTaken && onPreview(seat.id)}
              >
                <input
                  type="checkbox"
                  className={styles.input}
                  aria-label={`Fila ${seat.row}, lugar ${seat.number}, ${seat.isTaken ? 'ocupado' : seat.price}`}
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
