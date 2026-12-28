import { GatewayError } from './gateway/errors'

export const MAX_REQUESTS_PER_MINUTE = 20
const MINUTE_MS = 60_000

export const admitRequest = (sentAt: number[], now: number) => {
  const recent = sentAt.filter((time) => now - time < MINUTE_MS)
  const [oldest] = recent
  if (oldest !== undefined && recent.length >= MAX_REQUESTS_PER_MINUTE)
    throw new GatewayError('rateLimit', Math.ceil((oldest + MINUTE_MS - now) / 1000))
  return [...recent, now]
}
