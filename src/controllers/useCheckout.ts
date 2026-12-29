import { startTransition, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import {
  canCreate,
  checkoutReducer,
  depthOf,
  initialCheckout,
  openPaymentOf,
  screenOf,
  stepBefore,
  type CheckoutEvent,
  type Step,
} from '../models/checkout'
import type { CustomerFields } from '../models/customer'
import { describeDeadline, PAYMENT_SECONDS } from '../models/deadline'
import { GatewayError } from '../models/gateway/errors'
import {
  createReference,
  preparePayment,
  type Payment,
  type PaymentAction,
  type PaymentGateway,
} from '../models/payment'
import { admitRequest } from '../models/requestLimit'
import { useCountdown } from './useCountdown'

export const useCheckout = (gateway: PaymentGateway, onApproved: (paymentId: string) => void) => {
  const [state, dispatch] = useReducer(checkoutReducer, initialCheckout)
  const cooldown = useCountdown()
  const deadline = useCountdown()
  const [heldPayment, setHeldPayment] = useState<Payment>()
  const isLocked = useRef(false)
  const sentAt = useRef<number[]>([])

  useLayoutEffect(() => {
    if (state.status !== 'creating' && state.status !== 'processing') isLocked.current = false
  }, [state])

  useEffect(() => {
    if (deadline.seconds === 0 && openPaymentOf(state)) dispatch({ type: 'timeUp' })
  }, [deadline.seconds, state])

  const run = async (operationId: string, started: CheckoutEvent, request: () => Promise<CheckoutEvent>) => {
    if (isLocked.current || cooldown.isActive()) return
    isLocked.current = true
    dispatch(started)

    try {
      sentAt.current = admitRequest(sentAt.current, Date.now())
      const succeeded = await request()
      startTransition(() => dispatch(succeeded))
    } catch (error) {
      const failure = error instanceof GatewayError ? error : new GatewayError('invalidResponse')
      if (failure.kind === 'rateLimit') cooldown.start(failure.retryAfterSeconds)
      dispatch({ type: 'failed', operationId, kind: failure.kind })
    }
  }

  const goTo = (step: Step) => startTransition(() => dispatch({ type: 'goTo', step }))

  return {
    state,
    screen: screenOf(state),
    depth: depthOf(state),
    isPixHeld: heldPayment !== undefined && heldPayment === openPaymentOf(state),
    cooldownSeconds: cooldown.seconds,
    deadline: describeDeadline(deadline.seconds),
    goTo,

    goBack: () => {
      const step = stepBefore(state)
      if (step) goTo(step)
      else setHeldPayment(openPaymentOf(state))
      return step !== undefined
    },

    createPayment: async (seatIds: string[], customer: CustomerFields) => {
      if (!canCreate(state)) return
      const reference = createReference()
      await run(reference, { type: 'create', reference }, async () => {
        const payment = await gateway.create(preparePayment(reference, seatIds, customer))
        deadline.start(PAYMENT_SECONDS)
        return { type: 'created', payment }
      })
    },

    resolvePayment: async (action: PaymentAction) => {
      const payment = openPaymentOf(state)
      if (!payment) return
      await run(payment.id, { type: 'process', action }, async () => {
        const outcome = await gateway.resolve(payment.id, action)
        if (outcome === 'approved') onApproved(payment.id)
        return { type: 'resolved', paymentId: payment.id, outcome }
      })
    },
  }
}
