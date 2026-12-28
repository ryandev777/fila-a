import type { Concert } from '../../models/concert'
import type { Row } from '../../models/seating'
import { ConcertHeader } from '../concert/ConcertHeader'
import { SeatKey } from './SeatKey'
import { SeatMap } from './SeatMap'
import { SelectionPanel, type Selection } from './SelectionPanel'

type SeatingScreenProps = {
  concert: Concert
  rows: Row[]
  selection: Selection
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

export const SeatingScreen = ({ concert, rows, selection, onToggle, onPreview }: SeatingScreenProps) => (
  <div className="min-h-svh md:grid md:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_clamp(26rem,40vw,34rem)]">
    <a
      className="absolute top-3 left-3 z-2 bg-light px-5 py-3 font-semibold text-night underline not-focus:-translate-y-[200%]"
      href="#resumo"
    >
      Ir para o resumo
    </a>
    <main className="@container grid content-start gap-5 pb-8 xl:grid-cols-[minmax(15rem,1fr)_auto] xl:grid-rows-[1fr_auto] xl:p-8">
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
