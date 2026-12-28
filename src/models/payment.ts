import { concert } from './concert'
import { customerSchema, type CustomerFields } from './customer'
import { GatewayError } from './gateway/errors'
import { calculateTotalCents, describeSeats, isValidSelection } from './seating'

export const outcomeByAction = {
  approve: 'approved',
  decline: 'declined',
  cancel: 'cancelled',
  expire: 'expired',
} as const

export type PaymentAction = keyof typeof outcomeByAction
export type PaymentOutcome = (typeof outcomeByAction)[PaymentAction]

export type PaymentRequest = {
  reference: string
  totalCents: number
  description: string
  name: string
  email: string
  metadata: Record<string, string>
}

export type Payment = {
  id: string
  reference: string
  totalCents: number
  pixCode: string
}

export type PaymentGateway = {
  create: (request: PaymentRequest) => Promise<Payment>
  resolve: (paymentId: string, action: PaymentAction) => Promise<PaymentOutcome>
}

export const createReference = () => `fila-a-${crypto.randomUUID()}`

export const preparePayment = (
  reference: string,
  seatIds: string[],
  customer: CustomerFields,
): PaymentRequest => {
  const validCustomer = customerSchema.safeParse(customer)
  if (!isValidSelection(seatIds) || !validCustomer.success) throw new GatewayError('validation')

  const { name, email } = validCustomer.data
  return {
    reference,
    totalCents: calculateTotalCents(seatIds),
    description: `${concert.name}, lugares ${describeSeats(seatIds)}`,
    name,
    email,
    metadata: { lugares: seatIds.join(',') },
  }
}
