import type { Ref } from 'react'
import type { Concert } from '../../models/concert'
import type { Row } from '../../models/seating'
import { ConcertHeader } from '../concert/ConcertHeader'
import { Screen } from '../shared/Screen'
import { SeatKey } from './SeatKey'
import { SeatMap } from './SeatMap'
import { SelectionPanel, type Selection } from './SelectionPanel'

type SeatingScreenProps = {
  titleRef: Ref<HTMLHeadingElement>
  concert: Concert
  rows: Row[]
  selection: Selection
  ownIds: string[]
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
  onContinue: () => void
}

export const SeatingScreen = ({
  titleRef,
  concert,
  rows,
  selection,
  ownIds,
  onToggle,
  onPreview,
  onContinue,
}: SeatingScreenProps) => (
  <Screen>
    <a
      className="absolute top-3 left-3 z-20 bg-light px-5 py-3 font-semibold text-night underline not-focus:-translate-y-[200%]"
      href="#resumo"
    >
      Ir para o resumo
    </a>
    <main className="@container grid grow content-start gap-5 pb-8 xl:grid-cols-[minmax(15rem,1fr)_auto] xl:grid-rows-[1fr_auto] xl:p-8">
      <ConcertHeader concert={concert} titleRef={titleRef} />
      <SeatMap
        rows={rows}
        selectedIds={selection.selectedSeats.map((seat) => seat.id)}
        ownIds={ownIds}
        isFull={selection.isFull}
        onToggle={onToggle}
        onPreview={onPreview}
      />
      <SeatKey hasOwnSeats={ownIds.length > 0} />
    </main>
    <SelectionPanel {...selection} onContinue={onContinue} />
  </Screen>
)
