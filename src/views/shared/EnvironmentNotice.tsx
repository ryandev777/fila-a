import type { GatewayMode } from '../../models/gateway'

const notices: Record<GatewayMode, string> = {
  mock: 'Demonstração: nenhum pagamento é real',
  staging: 'Ambiente de testes: use dados inventados',
}

export const EnvironmentNotice = ({ mode }: { mode: GatewayMode }) => (
  <aside
    className="sticky top-0 z-10 grid h-notice place-items-center bg-night text-sm text-paper"
    aria-label="Ambiente"
  >
    {notices[mode]}
  </aside>
)
