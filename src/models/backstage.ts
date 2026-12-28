import { GatewayError, type GatewayErrorKind } from './gateway/errors'
import { REQUEST_TIMEOUT_MS } from './gateway/httpClient'
import { RESPONSE_DELAY_MS } from './gateway/mockGateway'
import type { PaymentAction } from './payment'

const REHEARSED_WAIT_SECONDS = 12

export type GatewayCall = {
  id: number
  action: 'create' | PaymentAction
  result?: 'done' | GatewayErrorKind
  duration?: string
}

export const describeDuration = (milliseconds: number) =>
  `${(milliseconds / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`

export const rehearseFailure = async (kind: GatewayErrorKind): Promise<never> => {
  const delay = kind === 'timeout' ? REQUEST_TIMEOUT_MS : RESPONSE_DELAY_MS
  await new Promise((resolve) => setTimeout(resolve, delay))
  throw new GatewayError(kind, kind === 'rateLimit' ? REHEARSED_WAIT_SECONDS : 0)
}
