import { TextButton } from '../shared/TextButton'
import { Armchair } from './Armchair'

export type Finder = {
  count: number | undefined
  maxCount: number
  seatBudgetCents: number
  priceRange: { min: number; max: number }
  budget: string
  hasOthers: boolean
  isEmpty: boolean
  onCount: (count: number) => void
  onBudget: (cents: number) => void
  onNext: () => void
}

const BUDGET_STEP = 1000

export const SeatFinder = ({
  count,
  maxCount,
  seatBudgetCents,
  priceRange,
  budget,
  hasOthers,
  isEmpty,
  onCount,
  onBudget,
  onNext,
}: Finder) => (
  <section className="max-w-80 px-5 text-paper xl:p-0" aria-label="Lugares juntos">
    <fieldset>
      <legend className="font-semibold">Quantos lugares juntos?</legend>
      <div className="mt-1 -ml-1 flex">
        {Array.from({ length: maxCount }, (_, index) => index + 1).map((number) => (
          <label key={number} className="group relative size-12">
            <input
              type="radio"
              name="lugares-juntos"
              className="peer absolute inset-0 z-1 size-full cursor-pointer opacity-0"
              aria-label={number === 1 ? '1 lugar' : `${number} lugares`}
              checked={number === count}
              onChange={() => onCount(number)}
            />
            <Armchair state={count && number <= count ? 'chosen' : 'free'} number={number} />
          </label>
        ))}
      </div>
    </fieldset>
    {count && (
      <div className="mt-1">
        <div className="flex min-h-11 items-center justify-between">
          <p>
            Até <span className="font-display text-lg leading-none font-extrabold italic">{budget}</span>
          </p>
          {hasOthers && <TextButton onClick={onNext}>Ver outra opção</TextButton>}
        </div>
        <input
          type="range"
          className="h-11 w-full cursor-pointer accent-light"
          aria-label="Gastar até"
          aria-valuetext={budget}
          min={priceRange.min}
          max={priceRange.max}
          step={BUDGET_STEP}
          value={seatBudgetCents}
          onChange={(event) => onBudget(event.target.valueAsNumber)}
        />
      </div>
    )}
    <p className="text-sm" aria-live="polite">
      {isEmpty && 'Não há tantos lugares juntos por esse valor. Aumente o valor ou diminua o grupo.'}
    </p>
  </section>
)
