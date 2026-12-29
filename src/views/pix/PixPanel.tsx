import { QRCodeSVG } from 'qrcode.react'
import type { Ref } from 'react'
import type { Deadline } from '../../models/deadline'
import type { GatewayErrorKind } from '../../models/gateway/errors'
import type { PaymentAction } from '../../models/payment'
import { Button } from '../shared/Button'
import { FailureNotice } from '../shared/FailureNotice'
import { OrderFooter } from '../shared/OrderFooter'
import { ScreenTitle } from '../shared/ScreenTitle'
import { TextButton } from '../shared/TextButton'
import { SimulationPanel } from './SimulationPanel'

type PixPanelProps = {
  titleRef: Ref<HTMLHeadingElement>
  pixCode: string
  seatNames: string
  total: string
  deadline: Deadline
  copyStatus: 'copied' | 'failed' | undefined
  isProcessing: boolean
  failure: GatewayErrorKind | undefined
  isHeld: boolean
  cooldownSeconds: number
  onCopy: () => void
  onResolve: (action: PaymentAction) => void
}

export const PixPanel = ({
  titleRef,
  pixCode,
  seatNames,
  total,
  deadline,
  copyStatus,
  isProcessing,
  failure,
  isHeld,
  cooldownSeconds,
  onCopy,
  onResolve,
}: PixPanelProps) => (
  <>
    <ScreenTitle ref={titleRef}>Pague com Pix</ScreenTitle>
    <div className="mt-1 grid gap-4 xl:grid-cols-[15rem_minmax(0,1fr)] xl:gap-6">
      <div>
        <p
          role="timer"
          aria-label="Tempo para pagar"
          className={`font-display text-display leading-none font-extrabold italic ${deadline.isEnding ? 'text-velvet-deep' : ''}`}
        >
          {deadline.timeLeft}
        </p>
        <p className="mt-2">A cortina fecha com o tempo. Depois, seus lugares voltam à venda.</p>
        <p className="mt-2 font-semibold">Código de teste: o app do banco não aceita.</p>
      </div>
      <QRCodeSVG
        className="h-auto w-full max-w-60 xl:order-first"
        value={pixCode}
        title="QR Code do Pix de teste"
        fgColor="currentColor"
        bgColor="transparent"
      />
    </div>
    <div>
      <p className="text-sm wrap-anywhere select-all">{pixCode}</p>
      <p role="status" className={copyStatus === 'failed' ? 'mt-2 font-semibold' : 'sr-only'}>
        {isProcessing && 'Esperando a resposta da gateway.'}
        {!isProcessing && copyStatus === 'copied' && 'Código copiado.'}
        {!isProcessing && copyStatus === 'failed' && 'Não deu para copiar. Selecione o código acima.'}
        {!isProcessing && deadline.isEnding && ' Falta menos de 1 minuto.'}
      </p>
      <TextButton aria-disabled={isProcessing || cooldownSeconds > 0} onClick={() => onResolve('cancel')}>
        Cancelar e liberar lugares
      </TextButton>
    </div>
    <OrderFooter
      label={seatNames}
      total={total}
      notice={
        failure ? (
          <FailureNotice kind={failure} isPixOpen />
        ) : (
          isHeld && (
            <p role="alert" className="basis-full rounded-md bg-light p-3 text-sm font-semibold">
              O Pix continua aberto. Para sair, cancele e libere os lugares.
            </p>
          )
        )
      }
    >
      <Button onClick={onCopy}>{copyStatus === 'copied' ? 'Código copiado' : 'Copiar código'}</Button>
    </OrderFooter>
    <SimulationPanel isProcessing={isProcessing} cooldownSeconds={cooldownSeconds} onResolve={onResolve} />
  </>
)
