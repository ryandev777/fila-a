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

  it.each(['João D’Ávila-Souza Jr.', "Ana d'Oro", 'Zoë Nuñez', '李 小龙'])('aceita o nome %s', (name) => {
    expect(customerSchema.parse({ ...valid, name }).name).toBe(name)
  })

  it.each(['+55 11 91234-5678', '11912345678', '(11)91234 5678'])('aceita o celular %s', (phone) => {
    expect(customerSchema.parse({ ...valid, phone }).phone).toBe('11912345678')
  })

  it.each([
    ['name', ' '],
    ['name', 'R'],
    ['name', 'x'.repeat(81)],
    ['name', '<img src=x>'],
    ['name', 'Rita\nPrado'],
    ['name', 'Rita 🎻'],
    ['email', ''],
    ['email', `${'r'.repeat(243)}@exemplo.com`],
    ['email', 'rita@'],
    ['phone', ''],
    ['phone', '(11) 3123-4567'],
    ['phone', '(20) 91234-5678'],
    ['phone', '(11) 81234-5678'],
  ])('recusa %s com "%s"', (field, value) => {
    const result = customerSchema.safeParse({ ...valid, [field]: value })
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([field])
  })

  it.each([
    ['', ''],
    ['(', ''],
    ['abc', ''],
    ['+', '+'],
    ['1', '(1'],
    ['11', '(11'],
    ['(11) ', '(11'],
    ['(119', '(11) 9'],
    ['(11) 912345', '(11) 91234-5'],
    ['11912345678', '(11) 91234-5678'],
    ['(11) 91234-56789', '(11) 91234-5678'],
    ['11 celular 9', '(11) 9'],
    ['+55 11 9123456', '+55 11 9123456'],
    ['+55 11 91234-5678', '(11) 91234-5678'],
  ])('põe a máscara do celular em "%s"', (typed, masked) => {
    expect(formatPhone(typed)).toBe(masked)
  })
})
