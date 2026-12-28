import { expect, it } from 'vitest'
import { admitRequest, MAX_REQUESTS_PER_MINUTE } from './requestLimit'

const fullMinute = Array.from({ length: MAX_REQUESTS_PER_MINUTE }, (_, index) => index * 1000)

it('aceita chamadas até o limite do minuto', () => {
  expect(admitRequest(fullMinute.slice(1), 30_000)).toHaveLength(MAX_REQUESTS_PER_MINUTE)
})

it('barra a chamada seguinte e diz quanto falta', () => {
  expect(() => admitRequest(fullMinute, 30_000)).toThrow(
    expect.objectContaining({ kind: 'rateLimit', retryAfterSeconds: 30 }),
  )
})

it('esquece as chamadas com mais de um minuto', () => {
  expect(admitRequest(fullMinute, 60_000)).toEqual([...fullMinute.slice(1), 60_000])
})
