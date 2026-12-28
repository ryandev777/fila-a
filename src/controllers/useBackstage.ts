import { useEffect, useRef, useState } from 'react'
import { describeDuration, rehearseFailure, type GatewayCall } from '../models/backstage'
import { GatewayError, type GatewayErrorKind } from '../models/gateway/errors'
import type { PaymentGateway } from '../models/payment'

const VISIBLE_CALLS = 8

export const useBackstage = (gateway: PaymentGateway) => {
  const [isOpen, setIsOpen] = useState(false)
  const [failure, setFailure] = useState<GatewayErrorKind>()
  const [calls, setCalls] = useState<GatewayCall[]>([])
  const callCount = useRef(0)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  const close = () => {
    if (panelRef.current?.contains(document.activeElement)) toggleRef.current?.focus()
    setIsOpen(false)
  }

  useEffect(() => {
    if (!isOpen) return
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && close()
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  const track = async <T>(action: GatewayCall['action'], request: () => Promise<T>) => {
    const id = ++callCount.current
    const startedAt = Date.now()
    setFailure(undefined)
    setCalls((previous) => [{ id, action }, ...previous].slice(0, VISIBLE_CALLS))

    const finish = (result: NonNullable<GatewayCall['result']>) => {
      const duration = describeDuration(Date.now() - startedAt)
      setCalls((previous) => previous.map((call) => (call.id === id ? { ...call, result, duration } : call)))
    }

    try {
      const response = await (failure ? rehearseFailure(failure) : request())
      finish('done')
      return response
    } catch (error) {
      finish(error instanceof GatewayError ? error.kind : 'invalidResponse')
      throw error
    }
  }

  const trackedGateway: PaymentGateway = {
    create: (request) => track('create', () => gateway.create(request)),
    resolve: (paymentId, action) => track(action, () => gateway.resolve(paymentId, action)),
  }

  return {
    gateway: trackedGateway,
    isOpen,
    toggleRef,
    panelRef,
    toggle: () => setIsOpen(!isOpen),
    close,
    failure,
    chooseFailure: setFailure,
    calls,
  }
}
