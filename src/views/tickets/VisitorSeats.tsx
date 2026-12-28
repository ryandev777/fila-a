import type { Visitor } from '../../models/visitors'
import { Armchair } from '../seating/Armchair'

type VisitorSeatsProps = {
  people: Visitor[]
  visitorId: string
  isLocked: boolean
  onSwitch: (visitor: Visitor) => void
}

export const VisitorSeats = ({ people, visitorId, isLocked, onSwitch }: VisitorSeatsProps) => (
  <fieldset className="xl:col-start-2 xl:row-start-2" disabled={isLocked}>
    <legend className="font-semibold">Quem está comprando</legend>
    <div className="mt-3 grid max-w-md grid-cols-4 gap-2 text-center text-sm">
      {people.map((visitor) => (
        <label key={visitor.id} className="group relative cursor-pointer has-disabled:cursor-not-allowed">
          <input
            type="radio"
            name="pessoa"
            className="peer absolute inset-0 z-1 size-full cursor-[inherit] opacity-0"
            checked={visitor.id === visitorId}
            onChange={() => onSwitch(visitor)}
          />
          <div className="mx-auto w-14 rounded-md peer-focus-visible:outline-3 peer-focus-visible:outline-paper">
            <Armchair
              state={visitor.id === visitorId ? 'chosen' : isLocked ? 'blocked' : 'free'}
              hasPerson={Boolean(visitor.contact.name)}
            />
          </div>
          <span className="mt-1 block leading-tight peer-checked:font-semibold peer-checked:text-light">
            {visitor.name}
          </span>
        </label>
      ))}
    </div>
    <p className="mt-3 text-sm text-room-text">
      {isLocked
        ? 'Termine ou cancele o Pix para trocar de pessoa.'
        : 'Pessoas de exemplo. Compras novas somem ao recarregar a página.'}
    </p>
  </fieldset>
)
