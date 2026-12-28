import type { Concert } from '../../models/concert'
import type { Row } from '../../models/seating'
import { ConcertHeader } from '../concert/ConcertHeader'
import { SeatKey } from './SeatKey'
import { SeatMap } from './SeatMap'
import { SelectionPanel, type Selection } from './SelectionPanel'
import styles from './SeatingScreen.module.css'

type SeatingScreenProps = {
  concert: Concert
  rows: Row[]
  selection: Selection
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

export const SeatingScreen = ({ concert, rows, selection, onToggle, onPreview }: SeatingScreenProps) => (
  <div className={styles.screen}>
    <a className={styles.skip} href="#resumo">
      Ir para o resumo
    </a>
    <main className={styles.room}>
      <ConcertHeader concert={concert} />
      <SeatMap
        rows={rows}
        selectedIds={selection.selectedSeats.map((seat) => seat.id)}
        isFull={selection.isFull}
        onToggle={onToggle}
        onPreview={onPreview}
      />
      <SeatKey />
    </main>
    <SelectionPanel {...selection} />
  </div>
)
