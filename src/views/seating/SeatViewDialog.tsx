import type { Neighbors } from '../../models/auditorium'
import type { Seat } from '../../models/seating'
import { BarButton } from '../shared/BarButton'
import { Button } from '../shared/Button'
import { ScreenTitle } from '../shared/ScreenTitle'
import type { TheaterPlan } from '../theater/Theater'
import { TheaterLayer } from '../theater/TheaterLayer'
import { ListenButton, type Listening } from './ListenButton'
import { StageView } from './StageView'

const directions = [
  { side: 'left', place: 'à esquerda', turn: 'rotate-180' },
  { side: 'front', place: 'mais perto', turn: '-rotate-90' },
  { side: 'back', place: 'mais para trás', turn: 'rotate-90' },
  { side: 'right', place: 'à direita', turn: '' },
] as const

const showModal = (dialog: HTMLDialogElement) => {
  dialog.showModal()
  return () => dialog.close()
}

export type SeatInView = {
  isOpen: boolean
  open: () => void
  close: () => void
  isFree: boolean
  description: string
  neighbors: Neighbors
  theater: TheaterPlan | undefined
  inlineTheater: TheaterPlan | undefined
}

type SeatViewDialogProps = {
  view: SeatInView
  seat: Seat
  isChosen: boolean
  isFull: boolean
  maxSeats: number
  listening: Listening
  onToggle: (seatId: string) => void
  onPreview: (seatId: string) => void
}

export const SeatViewDialog = ({
  view,
  seat,
  isChosen,
  isFull,
  maxSeats,
  listening,
  onToggle,
  onPreview,
}: SeatViewDialogProps) => {
  const canChange = isChosen || (view.isFree && !isFull)
  const describeChoice = () => {
    if (isChosen) return `Soltar a ${seat.id}`
    if (!view.isFree) return `A ${seat.id} está ocupada`
    return isFull ? `Limite de ${maxSeats} lugares` : `Escolher a ${seat.id} por ${seat.price}`
  }

  return (
    <dialog
      ref={showModal}
      className="m-0 size-full max-h-none max-w-none flex-col bg-night pr-edge-right pl-edge-left text-paper transition-[opacity,translate] duration-camera ease-camera open:flex starting:translate-y-8 starting:opacity-0"
      aria-labelledby="titulo-vista"
      aria-describedby="descricao-vista"
      onKeyDown={(event) => event.key === 'Escape' && event.stopPropagation()}
      onClose={({ currentTarget }) => {
        if (!currentTarget.open) view.close()
      }}
    >
      <header className="flex h-12 shrink-0 items-center justify-between pl-5 text-light">
        <ScreenTitle id="titulo-vista">Vista da {seat.id}</ScreenTitle>
        <BarButton onClick={view.close}>Fechar</BarButton>
      </header>
      <div className="relative min-h-0 grow overflow-hidden">
        <StageView seat={seat} isPlaying={listening.isPlaying} />
        <TheaterLayer theater={view.theater} isPlaying={listening.isPlaying} isFullScreen />
      </div>
      <footer className="flex shrink-0 flex-col gap-3 p-3 pb-bar-bottom landscape:flex-row landscape:items-center landscape:px-5">
        <div className="grow text-sm">
          <p id="descricao-vista" aria-live="polite">
            {view.description}
          </p>
          {view.theater && (
            <p className="text-room-text">
              Arraste ou toque para olhar em volta
              <span className="pointer-coarse:hidden"> ou use as setas</span>
            </p>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Mudar de poltrona">
          {directions.map(({ side, place, turn }) => {
            const neighbor = view.neighbors[side]
            return (
              <button
                key={side}
                type="button"
                className="flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-room px-3 font-semibold transition-colors hover:bg-room-far focus-visible:outline-light aria-disabled:cursor-default aria-disabled:text-room-line aria-disabled:hover:bg-room"
                aria-label={neighbor ? `Ir para a ${neighbor.id}, ${place}` : `Não há lugar livre ${place}`}
                aria-disabled={!neighbor}
                onClick={() => neighbor && onPreview(neighbor.id)}
              >
                <svg className={`size-3 fill-current ${turn}`} viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M3 1l7 5-7 5Z" />
                </svg>
                {neighbor?.id}
              </button>
            )
          })}
        </div>
        <div className="flex gap-2">
          <div className="relative grid min-h-12 place-content-center rounded-md bg-light px-3 whitespace-nowrap text-night focus-within:outline-paper hover:bg-light-deep">
            <ListenButton seatId={seat.id} {...listening} />
          </div>
          <div className="grid grow">
            <Button
              isQuiet={isChosen}
              aria-disabled={!canChange}
              onClick={() => canChange && onToggle(seat.id)}
            >
              {describeChoice()}
            </Button>
          </div>
        </div>
      </footer>
    </dialog>
  )
}
