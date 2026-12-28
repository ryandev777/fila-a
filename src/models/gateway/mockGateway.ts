import { outcomeByAction, type PaymentGateway } from '../payment'

export const RESPONSE_DELAY_MS = 900

const wait = () => new Promise((resolve) => setTimeout(resolve, RESPONSE_DELAY_MS))

export const mockGateway: PaymentGateway = {
  async create({ reference, totalCents }) {
    await wait()
    const id = `payments_${crypto.randomUUID().replaceAll('-', '').slice(0, 16)}`
    return { id, reference, totalCents, pixCode: `SIMULATED_PIX_NOT_PAYABLE_${id}` }
  },

  async resolve(_paymentId, action) {
    await wait()
    return outcomeByAction[action]
  },
}
