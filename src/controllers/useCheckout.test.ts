import { act, renderHook } from '@testing-library/react'
import { useLayoutEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GatewayError } from '../models/gateway/errors'
import { stagingGateway } from '../models/gateway/stagingGateway'
import type { PaymentGateway } from '../models/payment'
import { useCheckout } from './useCheckout'

const seatIds = ['C4', 'G1']
const customer = { name: 'Rita Prado', email: 'rita@exemplo.com', phone: '(11) 91234-5678' }

const create = vi.fn<PaymentGateway['create']>()
const resolve = vi.fn<PaymentGateway['resolve']>()
const onApproved = vi.fn()

const renderAtReview = (gateway: PaymentGateway = { create, resolve }) => {
  const { result } = renderHook(() => useCheckout(gateway, onApproved))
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

  it('entrega a compra uma vez, só quando o Pix é aprovado', async () => {
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    resolve.mockResolvedValueOnce('declined')
    await act(() => checkout.current.resolvePayment('decline'))
    expect(onApproved).not.toHaveBeenCalled()

    act(() => checkout.current.goTo('review'))
    await act(() => checkout.current.createPayment(seatIds, customer))
    await act(() => checkout.current.resolvePayment('approve'))
    expect(onApproved.mock.calls).toEqual([['payments_1']])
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

  it('aceita a próxima ação no instante em que o Pix aparece', async () => {
    const { result } = renderHook(() => {
      const checkout = useCheckout({ create, resolve }, onApproved)
      const { state, resolvePayment } = checkout
      useLayoutEffect(() => {
        if (state.status === 'awaiting') void resolvePayment('approve')
      })
      return checkout
    })
    act(() => result.current.goTo('customer'))
    act(() => result.current.goTo('review'))
    await act(() => result.current.createPayment(seatIds, customer))
    expect(resolve).toHaveBeenCalledTimes(1)
    expect(result.current.state.status).toBe('approved')
  })

  it('não passa de 20 chamadas por minuto à gateway', async () => {
    create.mockRejectedValue(new GatewayError('unavailable'))
    const checkout = renderAtReview()
    for (let attempt = 1; attempt <= 21; attempt++)
      await act(() => checkout.current.createPayment(seatIds, customer))
    expect(create).toHaveBeenCalledTimes(20)
    expect(checkout.current.state).toMatchObject({ status: 'error', kind: 'rateLimit' })
    expect(checkout.current.cooldownSeconds).toBe(60)

    await act(() => vi.advanceTimersByTimeAsync(60_000))
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(create).toHaveBeenCalledTimes(21)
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

  it('expira em 10 minutos sem chamar a gateway', async () => {
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    expect(checkout.current.deadline).toEqual({ timeLeft: '10:00', elapsed: 0, isEnding: false })

    await act(() => vi.advanceTimersByTimeAsync(300_000))
    expect(checkout.current.deadline).toEqual({ timeLeft: '5:00', elapsed: 0.5, isEnding: false })
    await act(() => vi.advanceTimersByTimeAsync(291_000))
    expect(checkout.current.deadline).toMatchObject({ timeLeft: '0:09', isEnding: true })
    await act(() => vi.advanceTimersByTimeAsync(9_000))
    expect(checkout.current.state.status).toBe('expired')
    expect(resolve).not.toHaveBeenCalled()
  })

  it('expira o Pix se a ação falhar depois do fim do prazo', async () => {
    resolve.mockImplementationOnce(
      () => new Promise((_, reject) => setTimeout(() => reject(new GatewayError('timeout')), 15_000)),
    )
    const checkout = renderAtReview()
    await act(() => checkout.current.createPayment(seatIds, customer))
    await act(() => vi.advanceTimersByTimeAsync(595_000))
    act(() => void checkout.current.resolvePayment('approve'))
    await act(() => vi.advanceTimersByTimeAsync(10_000))
    expect(checkout.current.state.status).toBe('processing')
    await act(() => vi.advanceTimersByTimeAsync(5_000))
    expect(checkout.current.state.status).toBe('expired')
  })
})
