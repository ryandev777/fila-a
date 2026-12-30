import type { GatewayErrorKind } from '../../models/gateway/errors'

export const failureLabels: Record<GatewayErrorKind, { name: string; hint: string }> = {
  unavailable: { name: 'Fora do ar', hint: 'erro 500 ou 503' },
  rateLimit: { name: 'Limite de chamadas', hint: 'erro 429' },
  authentication: { name: 'Token recusado', hint: 'erro 401' },
  validation: { name: 'Pedido recusado', hint: 'erro 400 ou 422' },
  timeout: { name: 'Sem resposta', hint: 'desiste em 15 s' },
  network: { name: 'Queda de conexão', hint: 'sem rede' },
  invalidResponse: { name: 'Resposta errada', hint: 'fora do formato' },
}
