import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PaymentRequest } from '../payment'
import { stagingGateway } from './stagingGateway'

const fetchMock = vi.fn<typeof fetch>()

const request: PaymentRequest = {
  reference: 'fila-a-1',
  totalCents: 14000,
  description: 'Quarteto Meia-Luz, lugares C4 e G1',
  name: 'Rita Prado',
  email: 'rita@exemplo.com',
  metadata: { lugares: 'C4,G1' },
}

const created = {
  id: 'payments_0123456789abcdef',
  type: 'payments',
  status: 'pending',
  environment: 'staging',
  simulated: true,
  reference: 'fila-a-1',
  amount: 140,
  pix_code: 'SIMULATED_PIX_NOT_PAYABLE_payments_0123456789abcdef',
}

const reply = (body: unknown, status = 200, headers?: HeadersInit) =>
  fetchMock.mockResolvedValueOnce(
    new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers }),
  )

beforeEach(() => vi.stubGlobal('fetch', fetchMock))

afterEach(() => {
  fetchMock.mockReset()
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('gateway de staging', () => {
  it('cria o Pix com valor decimal, sem token e sem cookies', async () => {
    reply(created, 201)
    await expect(stagingGateway.create(request)).resolves.toEqual({
      id: created.id,
      reference: 'fila-a-1',
      totalCents: 14000,
      pixCode: created.pix_code,
    })

    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe('/gateway-api/payments')
    expect(init).toMatchObject({ method: 'POST', credentials: 'omit' })
    expect(new Headers(init?.headers).has('Authorization')).toBe(false)
    expect(JSON.parse(String(init?.body))).toEqual({
      amount: 140,
      currency: 'BRL',
      method: 'pix',
      reference: 'fila-a-1',
      description: 'Quarteto Meia-Luz, lugares C4 e G1',
      name: 'Rita Prado',
      email: 'rita@exemplo.com',
      metadata: { lugares: 'C4,G1' },
    })
  })

  it.each([
    ['approve', 'approved'],
    ['decline', 'declined'],
    ['cancel', 'cancelled'],
    ['expire', 'expired'],
  ] as const)('envia %s e devolve %s', async (action, status) => {
    reply({ ...created, status })
    await expect(stagingGateway.resolve(created.id, action)).resolves.toBe(status)
    expect(fetchMock.mock.calls[0]?.[0]).toBe(`/gateway-api/payments/${created.id}/${action}`)
  })

  it.each([
    [400, 'validation'],
    [401, 'authentication'],
    [404, 'unavailable'],
    [413, 'validation'],
    [422, 'validation'],
    [429, 'rateLimit'],
    [500, 'unavailable'],
    [503, 'unavailable'],
  ])('traduz HTTP %i em %s', async (status, kind) => {
    reply({ error: 'detalhe_tecnico' }, status)
    await expect(stagingGateway.create(request)).rejects.toMatchObject({ kind })
  })

  it.each([
    ['em segundos', { 'Retry-After': '12' }, 12],
    ['em data', { 'Retry-After': 'Thu, 31 Dec 2026 12:00:30 GMT' }, 30],
    ['ausente', undefined, 60],
    ['ilegível', { 'Retry-After': 'depois' }, 60],
  ])('lê Retry-After %s', async (_, headers, retryAfterSeconds) => {
    vi.useFakeTimers({ now: new Date('2026-12-31T12:00:00Z') })
    reply('limite', 429, headers)
    await expect(stagingGateway.create(request)).rejects.toMatchObject({ retryAfterSeconds })
  })

  it.each([
    ['vazia', ''],
    ['em HTML', '<!doctype html>'],
    ['sem pix_code', { ...created, pix_code: undefined }],
    ['com outra referência', { ...created, reference: 'fila-a-2' }],
    ['com outro valor', { ...created, amount: 1 }],
    ['de produção', { ...created, environment: 'production' }],
    ['não simulada', { ...created, simulated: false }],
    ['com id fora do padrão', { ...created, id: '../balance' }],
  ])('recusa criação %s', async (_, body) => {
    reply(body, 201)
    await expect(stagingGateway.create(request)).rejects.toMatchObject({ kind: 'invalidResponse' })
  })

  it.each([
    ['outro pagamento', { id: 'payments_outro', status: 'approved' }],
    ['outro resultado', { status: 'declined' }],
  ])('recusa ação que devolve %s', async (_, change) => {
    reply({ ...created, ...change })
    await expect(stagingGateway.resolve(created.id, 'approve')).rejects.toMatchObject({
      kind: 'invalidResponse',
    })
  })

  it('não monta URL com id inválido', async () => {
    await expect(stagingGateway.resolve('payments_1/../../balance', 'approve')).rejects.toMatchObject({
      kind: 'validation',
    })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('trata queda de conexão como falha de rede', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(stagingGateway.create(request)).rejects.toMatchObject({ kind: 'network' })
  })

  it('aborta em 15 segundos sem repetir a requisição', async () => {
    vi.useFakeTimers()
    fetchMock.mockImplementationOnce(
      (_, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new DOMException('', 'AbortError')))
        }),
    )
    const outcome = expect(stagingGateway.create(request)).rejects.toMatchObject({ kind: 'timeout' })
    await vi.advanceTimersByTimeAsync(15_000)
    await outcome
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
