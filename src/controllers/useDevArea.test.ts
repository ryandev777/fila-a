import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { PaymentGateway } from '../models/payment'
import { useDevArea } from './useDevArea'

const request = {
  reference: 'fila-a-1',
  totalCents: 9000,
  description: 'Quarteto Meia-Luz, lugares C4',
  name: 'Rita Prado',
  email: 'rita@exemplo.com',
  metadata: { lugares: 'C4' },
}
const payment = { id: 'payments_1', reference: 'fila-a-1', totalCents: 9000, pixCode: 'PIX' }

const create = vi.fn<PaymentGateway['create']>()
const resolve = vi.fn<PaymentGateway['resolve']>()
const renderDevArea = () => renderHook(() => useDevArea({ create, resolve })).result

beforeEach(() => {
  vi.useFakeTimers()
  create.mockResolvedValue(payment)
  resolve.mockResolvedValue('approved')
})

afterEach(() => {
  vi.resetAllMocks()
  vi.useRealTimers()
})

it('registra cada chamada sem guardar dados pessoais', async () => {
  const devArea = renderDevArea()
  create.mockImplementation(() => new Promise((done) => setTimeout(() => done(payment), 900)))

  let pending: Promise<unknown> = Promise.resolve()
  act(() => void (pending = devArea.current.gateway.create(request)))
  expect(devArea.current.calls).toEqual([{ id: 1, action: 'create' }])

  await act(() => vi.advanceTimersByTimeAsync(900))
  await expect(pending).resolves.toEqual(payment)
  await act(() => devArea.current.gateway.resolve('payments_1', 'approve'))
  expect(devArea.current.calls).toEqual([
    { id: 2, action: 'approve', result: 'done', duration: '0 s' },
    { id: 1, action: 'create', result: 'done', duration: '0,9 s' },
  ])
  expect(JSON.stringify(devArea.current.calls)).not.toMatch(/Rita|exemplo|payments_/)
})

it.each([
  ['unavailable', 900, 0],
  ['rateLimit', 900, 12],
  ['timeout', 15_000, 0],
] as const)('provoca %s só na próxima chamada', async (kind, delay, retryAfterSeconds) => {
  const devArea = renderDevArea()
  act(() => devArea.current.chooseFailure(kind))
  expect(devArea.current.failure).toBe(kind)

  const failed = vi.fn()
  act(() => void devArea.current.gateway.create(request).catch(failed))
  expect(devArea.current.failure).toBeUndefined()
  await act(() => vi.advanceTimersByTimeAsync(delay - 1))
  expect(failed).not.toHaveBeenCalled()
  await act(() => vi.advanceTimersByTimeAsync(1))
  expect(failed).toHaveBeenCalledWith(expect.objectContaining({ kind, retryAfterSeconds }))
  expect(create).not.toHaveBeenCalled()
  expect(devArea.current.calls[0]).toMatchObject({ action: 'create', result: kind })

  await act(() => devArea.current.gateway.create(request))
  expect(create).toHaveBeenCalledTimes(1)
})
