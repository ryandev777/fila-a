import type { z } from '../zod'
import { errorFromResponse, GatewayError } from './errors'

export const REQUEST_TIMEOUT_MS = 15_000

export const postJson = async <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> => {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      credentials: 'omit',
      signal: abort.signal,
    })
    if (!response.ok) throw errorFromResponse(response)

    const result = schema.safeParse(await response.json())
    if (!result.success) throw new GatewayError('invalidResponse')
    return result.data
  } catch (error) {
    if (error instanceof GatewayError) throw error
    if (abort.signal.aborted) throw new GatewayError('timeout')
    if (error instanceof SyntaxError) throw new GatewayError('invalidResponse')
    throw new GatewayError('network')
  } finally {
    clearTimeout(timer)
  }
}
