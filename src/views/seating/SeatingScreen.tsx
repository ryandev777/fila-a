import type { Ref } from 'react'
import type { Concert } from '../../models/concert'
import type { Invite } from '../../models/invite'
import type { Row } from '../../models/seating'
import { ConcertHeader } from '../concert/ConcertHeader'
import { InviteStub } from '../shared/InviteStub'
import { Screen } from '../shared/Screen'
import { InstallInvite, type InstallOffer } from './InstallInvite'
import type { Listening } from './ListenButton'
import { SeatFinder, type Finder } from './SeatFinder'
import { SeatKey } from './SeatKey'
import { SeatMap } from './SeatMap'
import { SeatViewDialog, type SeatInView } from './SeatViewDialog'
import { SelectionPanel, type Selection } from './SelectionPanel'

type SeatingScreenProps = {
  titleRef: Ref<HTMLHeadingElement>
  concert: Concert
  rows: Row[]
  selection: Selection
  ownIds: string[]
  invite: (Invite & { hostNames: string }) | undefined
  isInviteOpen: boolean
  finder: Finder
  view: SeatInView
  listening: Listening
  install: InstallOffer
  isOpening: boolean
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
  invite,
  isInviteOpen,
  finder,
  view,
  listening,
  install,
  isOpening,
  onToggle,
  onPreview,
  onContinue,
}: SeatingScreenProps) => (
  <Screen>
    <main
      className={`@container grid grow content-start gap-5 overflow-clip pb-8 transition-colors duration-camera xl:grid-cols-[minmax(15rem,1fr)_auto] xl:grid-rows-[auto_1fr_auto] xl:gap-y-8 xl:p-8 ${listening.isPlaying ? 'bg-night' : 'bg-room'}`}
    >
      <ConcertHeader concert={concert} titleRef={titleRef}>
        {invite && isInviteOpen && (
          <section className="mt-4 max-w-96" aria-label="Convite">
            <InviteStub seatId={invite.seatId}>
              <p className="font-semibold">Chamaram você para o lado</p>
              <p className="text-sm">
                Quem chamou já tem {invite.hostNames}. A&nbsp;{invite.seatId} está livre, mas ainda não
                reservada.
              </p>
            </InviteStub>
          </section>
        )}
      </ConcertHeader>
      <SeatFinder {...finder} />
      <SeatMap
        rows={rows}
        selectedIds={selection.selectedSeats.map((seat) => seat.id)}
        ownIds={ownIds}
        invitedId={isInviteOpen ? invite?.seatId : undefined}
        hostIds={invite?.hostIds ?? []}
        isFull={selection.isFull}
        previewId={selection.previewSeat.id}
        listening={listening}
        onToggle={onToggle}
        onPreview={onPreview}
      />
      <div className="grid gap-5">
        <SeatKey hasOwnSeats={ownIds.length > 0} hasHost={!!invite} />
        {install.isOffered && <InstallInvite {...install} />}
      </div>
    </main>
    <SelectionPanel
      {...selection}
      view={view}
      isPlaying={listening.isPlaying}
      isOpening={isOpening}
      onContinue={onContinue}
    />
    {view.isOpen && (
      <SeatViewDialog
        view={view}
        seat={selection.previewSeat}
        isChosen={selection.selectedSeats.includes(selection.previewSeat)}
        isFull={selection.isFull}
        maxSeats={selection.maxSeats}
        listening={listening}
        onToggle={onToggle}
        onPreview={onPreview}
      />
    )}
  </Screen>
)
