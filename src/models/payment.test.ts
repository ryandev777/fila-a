import { describe, expect, it } from 'vitest'
import { createReference, preparePayment } from './payment'

const customer = { name: 'Rita Prado', email: 'rita@exemplo.com', phone: '(11) 91234-5678' }

describe('preparo do pagamento', () => {
  it('calcula o total pela sala e não envia o celular', () => {
    const request = preparePayment('fila-a-1', ['C4', 'G1'], customer)
    expect(request).toEqual({
      reference: 'fila-a-1',
      totalCents: 14000,
      description: 'Quarteto Meia-Luz, lugares C4 e G1',
      name: 'Rita Prado',
      email: 'rita@exemplo.com',
      metadata: { lugares: 'C4,G1' },
    })
    expect(JSON.stringify(request)).not.toContain('91234')
  })

  it.each([
    ['sem lugar', []],
    ['com lugar ocupado', ['C2']],
    ['com lugar que não existe', ['Z9']],
    ['com lugar repetido', ['C4', 'C4']],
    ['com mais de cinco lugares', ['C1', 'C3', 'C4', 'C5', 'C6', 'D1']],
  ])('barra pedido %s antes da gateway', (_, seatIds) => {
    expect(() => preparePayment('fila-a-1', seatIds, customer)).toThrow(
      expect.objectContaining({ kind: 'validation' }),
    )
  })

  it('barra dados inválidos antes da gateway', () => {
    expect(() => preparePayment('fila-a-1', ['C4'], { ...customer, email: 'rita@' })).toThrow(
      expect.objectContaining({ kind: 'validation' }),
    )
  })

  it('gera uma referência por tentativa', () => {
    expect(createReference()).not.toBe(createReference())
  })
})
