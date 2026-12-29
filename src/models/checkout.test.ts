import { describe, expect, it } from 'vitest'
import {
  checkoutReducer,
  initialCheckout,
  screenOf,
  stepBefore,
  type CheckoutEvent,
  type CheckoutState,
  type Step,
} from './checkout'
import type { Payment } from './payment'

const payment: Payment = { id: 'payments_1', reference: 'ref-1', totalCents: 9000, pixCode: 'PIX' }
const review: CheckoutState = { status: 'editing', step: 'review' }
const creating: CheckoutState = { status: 'creating', reference: 'ref-1' }
const awaiting: CheckoutState = { status: 'awaiting', payment }
const cancelling: CheckoutState = { status: 'processing', payment, action: 'cancel' }
const failedAction: CheckoutState = { status: 'error', kind: 'unavailable', payment }

const run = (state: CheckoutState, ...events: CheckoutEvent[]) => events.reduce(checkoutReducer, state)

describe('etapa anterior', () => {
  it.each<[string, CheckoutState, Step | undefined]>([
    ['dados', { status: 'editing', step: 'customer' }, 'seats'],
    ['revisão', review, 'customer'],
    ['criação que falhou', { status: 'error', kind: 'unavailable' }, 'customer'],
    ['criação sem resposta', { status: 'unknown', kind: 'timeout' }, 'customer'],
    ['Pix recusado', { status: 'declined', payment }, 'review'],
    ['criação em andamento', creating, undefined],
    ['Pix aberto', awaiting, undefined],
    ['Pix aberto depois de uma falha', failedAction, undefined],
    ['ação em andamento', cancelling, undefined],
  ])('de %s', (_, state, expected) => {
    expect(stepBefore(state)).toBe(expected)
  })
})

describe('estados do checkout', () => {
  it('percorre lugares, dados, revisão, Pix e resultado', () => {
    const final = run(
      initialCheckout,
      { type: 'goTo', step: 'customer' },
      { type: 'goTo', step: 'review' },
      { type: 'create', reference: 'ref-1' },
      { type: 'created', payment },
      { type: 'process', action: 'approve' },
      { type: 'resolved', paymentId: 'payments_1', outcome: 'approved' },
    )
    expect(final).toEqual({ status: 'approved', payment })
  })

  it.each<[string, CheckoutState, CheckoutEvent]>([
    ['pular os dados', initialCheckout, { type: 'goTo', step: 'review' }],
    ['criar sem revisar', initialCheckout, { type: 'create', reference: 'ref-1' }],
    ['criar duas vezes', creating, { type: 'create', reference: 'ref-2' }],
    ['editar durante a criação', creating, { type: 'goTo', step: 'seats' }],
    ['editar com Pix aberto', awaiting, { type: 'goTo', step: 'seats' }],
    ['editar com Pix aberto depois de uma falha', failedAction, { type: 'goTo', step: 'seats' }],
    ['criar outro com Pix aberto', failedAction, { type: 'create', reference: 'ref-2' }],
    ['aprovar enquanto cancela', cancelling, { type: 'process', action: 'approve' }],
    ['agir sem pagamento', { status: 'error', kind: 'rateLimit' }, { type: 'process', action: 'approve' }],
    ['receber criação de outra tentativa', creating, { type: 'created', payment: { ...payment, reference: 'ref-0' } }],
    ['receber criação depois do fim', awaiting, { type: 'created', payment }],
    ['receber resultado de outro pagamento', cancelling, { type: 'resolved', paymentId: 'payments_0', outcome: 'cancelled' }],
    ['receber resultado de outra ação', cancelling, { type: 'resolved', paymentId: 'payments_1', outcome: 'approved' }],
    ['receber falha de outra tentativa', creating, { type: 'failed', operationId: 'ref-0', kind: 'timeout' }],
    ['encerrar o prazo durante uma ação', cancelling, { type: 'timeUp' }],
    ['encerrar o prazo sem Pix aberto', review, { type: 'timeUp' }],
    ['revisar de novo um pedido aprovado', { status: 'approved', payment }, { type: 'goTo', step: 'review' }],
  ])('ignora: %s', (_, state, event) => {
    expect(checkoutReducer(state, event)).toBe(state)
  })

  it.each(['timeout', 'network'] as const)('trata %s como resultado desconhecido', (kind) => {
    const unknown = run(creating, { type: 'failed', operationId: 'ref-1', kind })
    expect(unknown).toEqual({ status: 'unknown', kind })
    expect(screenOf(unknown)).toBe('review')
    expect(run(unknown, { type: 'create', reference: 'ref-2' })).toEqual({ status: 'creating', reference: 'ref-2' })
  })

  it('mantém o Pix quando uma ação falha e deixa tentar de novo', () => {
    const failed = run(cancelling, { type: 'failed', operationId: 'payments_1', kind: 'unavailable' })
    expect(failed).toEqual(failedAction)
    expect(screenOf(failed)).toBe('pix')
    expect(run(failed, { type: 'process', action: 'cancel' })).toEqual(cancelling)
  })

  it.each([awaiting, failedAction])('expira o Pix quando o prazo acaba em $status', (state) => {
    expect(run(state, { type: 'timeUp' })).toEqual({ status: 'expired', payment })
  })

  it.each(['declined', 'cancelled', 'expired'] as const)('volta à revisão depois de %s', (status) => {
    expect(run({ status, payment }, { type: 'goTo', step: 'review' })).toEqual(review)
  })
})
