export type GatewayErrorKind =
  | 'validation'
  | 'authentication'
  | 'rateLimit'
  | 'unavailable'
  | 'network'
  | 'timeout'
  | 'invalidResponse'

export const DEFAULT_RETRY_SECONDS = 60

export class GatewayError extends Error {
  readonly kind: GatewayErrorKind
  readonly retryAfterSeconds: number

  constructor(kind: GatewayErrorKind, retryAfterSeconds = 0) {
    super(kind)
    this.name = 'GatewayError'
    this.kind = kind
    this.retryAfterSeconds = retryAfterSeconds
  }
}

const parseRetryAfter = (header: string | null) => {
  if (!header) return DEFAULT_RETRY_SECONDS
  const seconds = /^\d+$/.test(header) ? Number(header) : (Date.parse(header) - Date.now()) / 1000
  return seconds > 0 ? Math.ceil(seconds) : DEFAULT_RETRY_SECONDS
}

export const errorFromResponse = (response: Response) => {
  switch (response.status) {
    case 400:
    case 413:
    case 422:
      return new GatewayError('validation')
    case 401:
    case 403:
      return new GatewayError('authentication')
    case 429:
      return new GatewayError('rateLimit', parseRetryAfter(response.headers.get('Retry-After')))
    default:
      return new GatewayError('unavailable')
  }
}
