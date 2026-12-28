import { describe, expect, it } from 'vitest'
import { amountToCents, centsToAmount, formatCents } from './money'

describe('formatação de valores', () => {
  it('esconde os centavos de valor inteiro', () => {
    expect(formatCents(18000)).toBe('R$\u00a0180')
  })

  it('mostra os centavos quando existem', () => {
    expect(formatCents(123450)).toBe('R$\u00a01.234,50')
  })
})

describe('valor enviado à gateway', () => {
  it.each([
    [5000, 50],
    [14990, 149.9],
    [2901, 29.01],
  ])('converte %i centavos em %d e de volta', (cents, amount) => {
    expect(centsToAmount(cents)).toBe(amount)
    expect(amountToCents(amount)).toBe(cents)
  })
})
