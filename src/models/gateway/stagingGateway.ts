import { z } from '../zod'
import { amountToCents, centsToAmount } from '../money'
import { outcomeByAction, type PaymentGateway } from '../payment'
import { GatewayError } from './errors'
import { postJson } from './httpClient'

const PAYMENTS_PATH = '/gateway-api/payments'

const paymentIdSchema = z.string().regex(/^payments_[A-Za-z0-9]{1,64}$/)

const stagingFields = {
  id: paymentIdSchema,
  environment: z.literal('staging'),
  simulated: z.literal(true),
}

const createdSchema = z.object({
  ...stagingFields,
  status: z.literal('pending'),
  reference: z.string(),
  amount: z.number(),
  pix_code: z.string().min(1).max(512),
})

const resolvedSchema = z.object({
  ...stagingFields,
  status: z.enum(outcomeByAction),
})

export const stagingGateway: PaymentGateway = {
  async create({ reference, totalCents, description, name, email, metadata }) {
    const payment = await postJson(
      PAYMENTS_PATH,
      {
        amount: centsToAmount(totalCents),
        currency: 'BRL',
        method: 'pix',
        reference,
        description,
        name,
        email,
        metadata,
      },
      createdSchema,
    )
    if (payment.reference !== reference || amountToCents(payment.amount) !== totalCents) {
      throw new GatewayError('invalidResponse')
    }
    return { id: payment.id, reference, totalCents, pixCode: payment.pix_code }
  },

  async resolve(paymentId, action) {
    if (!paymentIdSchema.safeParse(paymentId).success) throw new GatewayError('validation')

    const payment = await postJson(
      `${PAYMENTS_PATH}/${encodeURIComponent(paymentId)}/${action}`,
      {},
      resolvedSchema,
    )
    if (payment.id !== paymentId || payment.status !== outcomeByAction[action]) {
      throw new GatewayError('invalidResponse')
    }
    return payment.status
  },
}
