import { startTransition, useEffect, useReducer, useRef } from 'react'
import {
  canCreate,
  checkoutReducer,
  initialCheckout,
  openPaymentOf,
  screenOf,
  type CheckoutEvent,
  type Step,
} from '../models/checkout'
import type { CustomerFields } from '../models/customer'
import { GatewayError } from '../models/gateway/errors'
import {
  createReference,
  preparePayment,
  type PaymentAction,
  type PaymentGateway,
} from '../models/payment'
import { useCooldown } from './useCooldown'

export const useCheckout = (gateway: PaymentGateway) => {
  const [state, dispatch] = useReducer(checkoutReducer, initialCheckout)
  const cooldown = useCooldown()
  const isLocked = useRef(false)

  useEffect(() => {
    if (state.status !== 'creating' && state.status !== 'processing') isLocked.current = false
  }, [state])

  const run = async (
    operationId: string,
    started: CheckoutEvent,
    request: () => Promise<CheckoutEvent>,
  ) => {
    if (isLocked.current || cooldown.isActive()) return
    isLocked.current = true
    dispatch(started)

    try {
      dispatch(await request())
    } catch (error) {
      const failure = error instanceof GatewayError ? error : new GatewayError('invalidResponse')
      if (failure.kind === 'rateLimit') cooldown.start(failure.retryAfterSeconds)
      dispatch({ type: 'failed', operationId, kind: failure.kind })
    }
  }

  return {
    state,
    screen: screenOf(state),
    cooldownSeconds: cooldown.seconds,
    goTo: (step: Step) => startTransition(() => dispatch({ type: 'goTo', step })),

    createPayment: async (seatIds: string[], customer: CustomerFields) => {
      if (!canCreate(state)) return
      const reference = createReference()
      await run(reference, { type: 'create', reference }, async () => ({
        type: 'created',
        payment: await gateway.create(preparePayment(reference, seatIds, customer)),
      }))
    },

    resolvePayment: async (action: PaymentAction) => {
      const payment = openPaymentOf(state)
      if (!payment) return
      await run(payment.id, { type: 'process', action }, async () => ({
        type: 'resolved',
        paymentId: payment.id,
        outcome: await gateway.resolve(payment.id, action),
      }))
    },
  }
}
