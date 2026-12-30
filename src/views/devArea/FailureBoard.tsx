import type { GatewayErrorKind } from '../../models/gateway/errors'
import { failureLabels } from './failureLabels'

type FaderProps = { name: string; hint?: string; isOn: boolean; onChoose: () => void }

const Fader = ({ name, hint, isOn, onChoose }: FaderProps) => (
  <label className="group relative flex min-h-11 pointer-fine:min-h-9 cursor-pointer items-center gap-4 border-t border-room-far transition-colors hover:text-light has-checked:text-light has-focus-visible:outline-3 has-focus-visible:outline-velvet">
    <input type="radio" name="falha" className="sr-only" checked={isOn} onChange={onChoose} />
    <span className="grid h-7 w-5 justify-items-center">
      <span className="col-start-1 row-start-1 w-1.5 rounded-full bg-room-far" />
      <span className="col-start-1 row-start-1 h-2.5 w-5 translate-y-4.5 rounded-xs bg-room-text transition group-has-checked:translate-y-0 group-has-checked:bg-light" />
    </span>
    <span className="grow">{name}</span>
    <span className="text-sm text-room-text">{hint}</span>
  </label>
)

type FailureBoardProps = {
  failure: GatewayErrorKind | undefined
  onChoose: (failure: GatewayErrorKind | undefined) => void
}

export const FailureBoard = ({ failure, onChoose }: FailureBoardProps) => (
  <fieldset>
    <legend className="pb-2 font-semibold">A próxima chamada vai</legend>
    <Fader name="Funcionar normalmente" isOn={!failure} onChoose={() => onChoose(undefined)} />
    {(Object.keys(failureLabels) as GatewayErrorKind[]).map((kind) => (
      <Fader key={kind} {...failureLabels[kind]} isOn={failure === kind} onChoose={() => onChoose(kind)} />
    ))}
  </fieldset>
)
