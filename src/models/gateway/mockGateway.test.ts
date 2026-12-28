import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentRequest } from '../payment'
import { mockGateway } from './mockGateway'

const request: PaymentRequest = {
  reference: 'fila-a-1',
  totalCents: 14000,
  description: 'Quarteto Meia-Luz, lugares C4 e G1',
  name: 'Rita Prado',
  email: 'rita@exemplo.com',
  metadata: { lugares: 'C4,G1' },
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('gateway de demonstração', () => {
  it('cria um Pix que se declara simulado, sem usar a rede', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch')
    const creation = mockGateway.create(request)
    await vi.runAllTimersAsync()
    const payment = await creation
    expect(payment).toMatchObject({ reference: 'fila-a-1', totalCents: 14000 })
    expect(payment.pixCode).toBe(`SIMULATED_PIX_NOT_PAYABLE_${payment.id}`)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('devolve o resultado de cada ação', async () => {
    const outcomes = Promise.all(
      (['approve', 'decline', 'cancel', 'expire'] as const).map((action) => mockGateway.resolve('payments_1', action)),
    )
    await vi.runAllTimersAsync()
    expect(await outcomes).toEqual(['approved', 'declined', 'cancelled', 'expired'])
  })
})
