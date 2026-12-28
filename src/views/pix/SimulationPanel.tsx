import type { PaymentAction } from '../../models/payment'

const answers: { action: PaymentAction; label: string }[] = [
  { action: 'approve', label: 'Aprovar' },
  { action: 'decline', label: 'Recusar' },
  { action: 'expire', label: 'Expirar' },
]

type SimulationPanelProps = {
  isProcessing: boolean
  cooldownSeconds: number
  onResolve: (action: PaymentAction) => void
}

const describe = (isProcessing: boolean, cooldownSeconds: number) => {
  if (isProcessing) return 'Esperando a resposta da gateway'
  if (cooldownSeconds > 0) return `Espere ${cooldownSeconds} s para tentar de novo`
  return 'Nenhum banco recebe este Pix. Você escolhe a resposta.'
}

export const SimulationPanel = ({ isProcessing, cooldownSeconds, onResolve }: SimulationPanelProps) => (
  <section className="-mx-5 bg-mist px-5 py-4 md:-mb-5 xl:-mx-8 xl:-mb-8 xl:px-8" aria-labelledby="simulacao">
    <h3 id="simulacao" className="font-semibold">
      Simular retorno da gateway
    </h3>
    <p className="text-sm">{describe(isProcessing, cooldownSeconds)}</p>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {answers.map(({ action, label }) => (
        <button
          key={action}
          type="button"
          className="min-h-11 cursor-pointer rounded-md border-2 border-room bg-paper font-semibold transition-colors hover:bg-room hover:text-paper aria-disabled:pointer-events-none aria-disabled:border-room-line aria-disabled:bg-mist aria-disabled:text-room"
          aria-disabled={isProcessing || cooldownSeconds > 0}
          onClick={() => onResolve(action)}
        >
          {label}
        </button>
      ))}
    </div>
  </section>
)
