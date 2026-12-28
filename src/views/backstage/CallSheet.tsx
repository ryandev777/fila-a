import type { GatewayCall } from '../../models/backstage'
import { failureLabels } from './failureLabels'

const actions: Record<GatewayCall['action'], { name: string; route: string; done: string }> = {
  create: { name: 'Criar pagamento', route: '/payments', done: 'criado' },
  approve: { name: 'Aprovar', route: '/payments/:id/approve', done: 'aprovado' },
  decline: { name: 'Recusar', route: '/payments/:id/decline', done: 'recusado' },
  cancel: { name: 'Cancelar', route: '/payments/:id/cancel', done: 'cancelado' },
  expire: { name: 'Expirar', route: '/payments/:id/expire', done: 'expirado' },
}

const describeResult = ({ action, result, duration }: GatewayCall) => {
  if (!result) return 'esperando'
  const name = result === 'done' ? actions[action].done : failureLabels[result].name.toLowerCase()
  return `${name}, ${duration}`
}

type CallSheetProps = { calls: GatewayCall[]; maxRequests: number }

export const CallSheet = ({ calls, maxRequests }: CallSheetProps) => (
  <div>
    <h3 className="font-semibold">Chamadas feitas</h3>
    <p className="pb-2 text-sm text-room-text">
      {calls.length
        ? `Até ${maxRequests} por minuto, sem mostrar dados pessoais.`
        : 'Nenhuma ainda. Gere um Pix para ver a primeira.'}
    </p>
    <ol aria-label="Chamadas à gateway">
      {calls.map((call) => (
        <li
          key={call.id}
          className="flex flex-wrap items-baseline justify-between gap-x-3 border-t border-room-far py-2"
        >
          <p>{actions[call.action].name}</p>
          <p
            className={`text-right text-sm font-semibold ${call.result && call.result !== 'done' ? 'text-velvet-light' : 'text-light'}`}
          >
            {describeResult(call)}
          </p>
          <p className="w-full text-sm text-room-text">POST {actions[call.action].route}</p>
        </li>
      ))}
    </ol>
  </div>
)
