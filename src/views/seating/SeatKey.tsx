import { Armchair } from './Armchair'

const meanings = [
  { state: 'free', label: 'Livre' },
  { state: 'chosen', label: 'Escolhido' },
  { state: 'taken', label: 'Ocupado' },
  { state: 'mine', label: 'Seu' },
] as const

export const SeatKey = ({ hasOwnSeats }: { hasOwnSeats: boolean }) => (
  <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-paper xl:grid xl:grid-cols-[auto_auto] xl:justify-start">
    {meanings
      .filter(({ state }) => hasOwnSeats || state !== 'mine')
      .map(({ state, label }) => (
        <span key={state} className="grid grid-cols-[1.75rem_auto] items-center gap-2">
          <Armchair state={state} />
          {label}
        </span>
      ))}
  </div>
)
