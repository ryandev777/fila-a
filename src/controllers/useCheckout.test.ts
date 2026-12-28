import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GatewayError } from '../models/gateway/errors'
import { stagingGateway } from '../models/gateway/stagingGateway'
import type { PaymentGateway } from '../models/payment'
import { useCheckout } from './useCheckout'

const seatIds = ['C4', 'G1']
const customer = { name: 'Rita Prado', email: 'rita@exemplo.com', phone: '(11) 91234-5678' }

const create = vi.fn<PaymentGateway['create']>()
const resolve = vi.fn<PaymentGateway['resolve']>()

const renderAtReview = (gateway: PaymentGateway = { create, resolve }) => {
  const { result } = renderHook(() => useCheckout(gateway))
  act(() => result.current.goTo('customer'))
  act(() => result.current.goTo('review'))
  return result
}

beforeEach(() => {
  vi.useFakeTimers()
  create.mockImplementation(async ({ reference, totalCents }) => ({
    id: 'payments_1',
    reference,
    totalCents,
    pixCode: 'PIX',
  }))
  resolve.mockResolvedValue('approved')
})

afterEach(() => {
  vi.resetAllMocks()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('controle do checkout', () => {
  it('envia uma criação só quando o clique se repete antes da próxima renderização', async () => {
    const checkout = renderAtReview()
    await act(async () => {
      const { createPayment } = checkout.current
      await Promise.all([1, 2, 3].map(() => createPayment(seatIds, customer)))
    })
    expect(create).toHaveBeenCalledTimes(1)
    expect(checkout.current.state.status).toBe('awaiting')
  })

  it('não deixa cancelar enquanto a aprovação está em andamento', async () => {
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    await act(async () => {
      const { resolvePayment } = checkout.current
      await Promise.all([resolvePayment('approve'), resolvePayment('cancel')])
    })
    expect(resolve.mock.calls).toEqual([['payments_1', 'approve']])
    expect(checkout.current.state.status).toBe('approved')
  })

  it('usa outra referência em cada tentativa', async () => {
    create.mockRejectedValueOnce(new GatewayError('unavailable'))
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(checkout.current.state).toMatchObject({ status: 'error', kind: 'unavailable' })
    await act(() => checkout.current.createPayment(seatIds, customer))

    const [first, second] = create.mock.calls.map(([request]) => request.reference)
    expect(first).not.toBe(second)
  })

  it('libera a trava depois de um pedido inválido', async () => {
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(['C2'], customer))
    expect(checkout.current.state).toMatchObject({ status: 'error', kind: 'validation' })
    expect(create).not.toHaveBeenCalled()

    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(checkout.current.state.status).toBe('awaiting')
  })

  it('mostra resultado desconhecido após 15 s e descarta a resposta atrasada', async () => {
    const lateResponse = vi.fn()
    const fetchMock = vi.fn<typeof fetch>(
      (_, init) =>
        new Promise((settle, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')))
          setTimeout(() => {
            lateResponse()
            settle(new Response('{}', { status: 201 }))
          }, 20_000)
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const checkout = renderAtReview(stagingGateway)
    act(() => void checkout.current.createPayment(seatIds, customer))
    await act(() => vi.advanceTimersByTimeAsync(14_999))
    expect(checkout.current.state.status).toBe('creating')

    await act(() => vi.advanceTimersByTimeAsync(1))
    const afterTimeout = checkout.current.state
    expect(afterTimeout).toMatchObject({ status: 'unknown', kind: 'timeout' })

    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(lateResponse).toHaveBeenCalled()
    expect(checkout.current.state).toBe(afterTimeout)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('segura novas tentativas durante a espera do 429 e conta o tempo', async () => {
    create.mockRejectedValueOnce(new GatewayError('rateLimit', 12))
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(checkout.current.cooldownSeconds).toBe(12)

    await act(() => vi.advanceTimersByTimeAsync(5_000))
    expect(checkout.current.cooldownSeconds).toBe(7)
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(create).toHaveBeenCalledTimes(1)

    await act(() => vi.advanceTimersByTimeAsync(7_000))
    expect(checkout.current.cooldownSeconds).toBe(0)
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(checkout.current.state.status).toBe('awaiting')
  })
})
