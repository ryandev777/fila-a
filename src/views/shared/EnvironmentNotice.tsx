import type { ReactNode } from 'react'
import type { GatewayMode } from '../../models/gateway'

const notices: Record<GatewayMode, string> = {
  mock: 'Demonstração: sem cobrança',
  staging: 'Ambiente de testes',
}

type EnvironmentNoticeProps = { mode: GatewayMode; notice: ReactNode; children: ReactNode }

export const EnvironmentNotice = ({ mode, notice, children }: EnvironmentNoticeProps) => (
  <aside
    className="sticky top-0 z-10 flex h-notice items-center justify-between bg-night pr-2 pl-5 text-sm text-paper xl:pr-5 xl:pl-8"
    aria-label="Ambiente"
  >
    <p className="leading-tight">{notices[mode]}</p>
    {notice}
    <div className="flex h-full">{children}</div>
  </aside>
)
