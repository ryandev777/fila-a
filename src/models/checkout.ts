import type { GatewayErrorKind } from './gateway/errors'
import { outcomeByAction, type Payment, type PaymentAction, type PaymentOutcome } from './payment'

export type Step = 'seats' | 'customer' | 'review'

type UnknownKind = Extract<GatewayErrorKind, 'timeout' | 'network'>

export type CheckoutState =
  | { status: 'editing'; step: Step }
  | { status: 'creating'; reference: string }
  | { status: 'awaiting'; payment: Payment }
  | { status: 'processing'; payment: Payment; action: PaymentAction }
  | { status: PaymentOutcome; payment: Payment }
  | { status: 'unknown'; kind: UnknownKind; payment?: Payment }
  | { status: 'error'; kind: Exclude<GatewayErrorKind, UnknownKind>; payment?: Payment }

export type CheckoutEvent =
  | { type: 'goTo'; step: Step }
  | { type: 'create'; reference: string }
  | { type: 'created'; payment: Payment }
  | { type: 'process'; action: PaymentAction }
  | { type: 'resolved'; paymentId: string; outcome: PaymentOutcome }
  | { type: 'failed'; operationId: string; kind: GatewayErrorKind }
  | { type: 'timeUp' }

export const initialCheckout: CheckoutState = { status: 'editing', step: 'seats' }

export const screenOf = (state: CheckoutState) => {
  switch (state.status) {
    case 'editing':
      return state.step
    case 'creating':
      return 'review'
    case 'awaiting':
    case 'processing':
      return 'pix'
    case 'unknown':
    case 'error':
      return state.payment ? 'pix' : 'review'
    default:
      return 'result'
  }
}

const depths = { seats: 0, customer: 1, review: 2, pix: 3, result: 3 }

export const depthOf = (state: CheckoutState) => depths[screenOf(state)]

export const stepBefore = (state: CheckoutState): Step | undefined => {
  switch (state.status) {
    case 'editing':
      return state.step === 'review' ? 'customer' : 'seats'
    case 'unknown':
    case 'error':
      return state.payment ? undefined : 'customer'
    case 'declined':
      return 'review'
  }
}

export const canCreate = (state: CheckoutState) =>
  screenOf(state) === 'review' && state.status !== 'creating'

export const openPaymentOf = (state: CheckoutState) => {
  switch (state.status) {
    case 'awaiting':
    case 'unknown':
    case 'error':
      return state.payment
  }
}

const canGoTo = (state: CheckoutState, step: Step) => {
  switch (state.status) {
    case 'editing':
      return !(state.step === 'seats' && step === 'review')
    case 'unknown':
    case 'error':
      return !state.payment
    case 'approved':
      return step === 'seats'
    case 'declined':
    case 'cancelled':
    case 'expired':
      return true
    default:
      return false
  }
}

const isCurrentOperation = (state: CheckoutState, operationId: string) =>
  (state.status === 'creating' && state.reference === operationId) ||
  (state.status === 'processing' && state.payment.id === operationId)

export const checkoutReducer = (state: CheckoutState, event: CheckoutEvent): CheckoutState => {
  switch (event.type) {
    case 'goTo':
      return canGoTo(state, event.step) ? { status: 'editing', step: event.step } : state

    case 'create':
      return canCreate(state) ? { status: 'creating', reference: event.reference } : state

    case 'created':
      return state.status === 'creating' && state.reference === event.payment.reference
        ? { status: 'awaiting', payment: event.payment }
        : state

    case 'process': {
      const payment = openPaymentOf(state)
      return payment ? { status: 'processing', payment, action: event.action } : state
    }

    case 'resolved':
      return state.status === 'processing' &&
        state.payment.id === event.paymentId &&
        outcomeByAction[state.action] === event.outcome
        ? { status: event.outcome, payment: state.payment }
        : state

    case 'timeUp': {
      const payment = openPaymentOf(state)
      return payment ? { status: 'expired', payment } : state
    }

    case 'failed': {
      if (!isCurrentOperation(state, event.operationId)) return state
      const { kind } = event
      const open = state.status === 'processing' ? { payment: state.payment } : {}
      return kind === 'timeout' || kind === 'network'
        ? { status: 'unknown', kind, ...open }
        : { status: 'error', kind, ...open }
    }
  }
}
