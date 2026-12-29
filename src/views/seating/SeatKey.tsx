import { Armchair } from './Armchair'

const meanings = [
  { state: 'free', label: 'Livre' },
  { state: 'chosen', label: 'Escolhido' },
  { state: 'taken', label: 'Ocupado' },
  { state: 'mine', label: 'Seu' },
  { state: 'host', label: 'Quem chamou' },
] as const

export const SeatKey = ({ hasOwnSeats, hasHost }: { hasOwnSeats: boolean; hasHost: boolean }) => (
  <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-paper xl:grid xl:grid-cols-[auto_auto] xl:justify-start">
    {meanings
      .filter(({ state }) => (hasOwnSeats || state !== 'mine') && (hasHost || state !== 'host'))
      .map(({ state, label }) => (
        <span key={state} className="grid grid-cols-[1.75rem_auto] items-center gap-2">
          <Armchair state={state} />
          {label}
        </span>
      ))}
  </div>
)
