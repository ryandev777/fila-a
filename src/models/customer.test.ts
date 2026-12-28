import { describe, expect, it } from 'vitest'
import { customerSchema, formatPhone } from './customer'

const valid = { name: ' Rita Prado ', email: ' rita@exemplo.com ', phone: '(11) 91234-5678' }

describe('dados de quem compra', () => {
  it('guarda nome e e-mail sem espaços sobrando e o celular só com números', () => {
    expect(customerSchema.parse(valid)).toEqual({
      name: 'Rita Prado',
      email: 'rita@exemplo.com',
      phone: '11912345678',
    })
  })

  it.each(['+55 11 91234-5678', '11912345678', '(11)91234 5678'])('aceita o celular %s', (phone) => {
    expect(customerSchema.parse({ ...valid, phone }).phone).toBe('11912345678')
  })

  it.each([
    ['name', ' '],
    ['name', 'R'],
    ['name', 'x'.repeat(81)],
    ['email', ''],
    ['email', 'rita@'],
    ['phone', ''],
    ['phone', '(11) 3123-4567'],
    ['phone', '(20) 91234-5678'],
    ['phone', '(11) 81234-5678'],
  ])('recusa %s com "%s"', (field, value) => {
    const result = customerSchema.safeParse({ ...valid, [field]: value })
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field])
  })

  it('formata o celular só quando o número está completo', () => {
    expect(formatPhone('11912345678')).toBe('(11) 91234-5678')
    expect(formatPhone('+55 11 91234-5678')).toBe('(11) 91234-5678')
    expect(formatPhone('1191')).toBe('1191')
  })
})
