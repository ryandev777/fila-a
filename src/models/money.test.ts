import { describe, expect, it } from 'vitest'
import { formatCents } from './money'

describe('formatação de valores', () => {
  it('esconde os centavos de valor inteiro', () => {
    expect(formatCents(18000)).toBe('R$\u00a0180')
  })

  it('mostra os centavos quando existem', () => {
    expect(formatCents(123450)).toBe('R$\u00a01.234,50')
  })
})
