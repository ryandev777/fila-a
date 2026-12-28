import { Armchair } from './Armchair'

const meanings = [
  { state: 'free', label: 'Livre' },
  { state: 'chosen', label: 'Escolhido' },
  { state: 'taken', label: 'Ocupado' },
] as const

export const SeatKey = () => (
  <div className="flex justify-center gap-5 text-sm text-paper xl:justify-start">
    {meanings.map(({ state, label }) => (
      <span key={state} className="grid grid-cols-[1.75rem_auto] items-center gap-2">
        <Armchair state={state} />
        {label}
      </span>
    ))}
  </div>
)
