import type { GatewayMode } from '../../models/gateway'
import { TextButton } from './TextButton'

const offlineTexts: Record<GatewayMode, string> = {
  mock: 'Sem internet, a loja continua: aqui o pagamento é simulado.',
  staging: 'Sem internet, dá para escolher lugares, mas não gerar o Pix.',
}

type TopNoticeProps = {
  mode: GatewayMode
  connection: { isOffline: boolean; dismiss: () => void }
  update: { isReady: boolean; apply: () => void; dismiss: () => void }
}

export const TopNotice = ({ mode, connection, update }: TopNoticeProps) => (
  <div className="absolute inset-x-0 top-full overflow-clip md:static md:h-full" aria-live="polite">
    {(connection.isOffline || update.isReady) && (
      <div className="flex h-full items-center gap-4 bg-light px-5 py-1.5 leading-tight text-night transition-transform duration-camera ease-camera md:py-0 starting:-translate-y-full">
        <p className="grow">
          {connection.isOffline ? offlineTexts[mode] : 'Há versão nova. Atualizar recomeça a visita.'}
        </p>
        {!connection.isOffline && <TextButton onClick={update.apply}>Atualizar</TextButton>}
        <TextButton onClick={connection.isOffline ? connection.dismiss : update.dismiss}>
          {connection.isOffline ? 'Entendi' : 'Agora não'}
        </TextButton>
      </div>
    )}
  </div>
)
