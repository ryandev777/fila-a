import { describe, expect, it } from 'vitest'
import { concert } from './concert'
import { customerSchema } from './customer'
import { getSeat } from './seating'
import { addPurchase, boughtSeatIds, describePurchase, isUpcoming, visitors, type Visitor } from './visitors'

const [rita, caio] = visitors as [Visitor, Visitor]
const purchase = { id: 'payments_44747429c16a4829', concert, seatIds: ['C4', 'G1'], holder: 'Rita Prado' }

describe('pessoas de exemplo', () => {
  it('têm dados que o formulário aceita, menos quem compra sem conta', () => {
    const accepted = visitors.filter(({ contact }) => customerSchema.safeParse(contact).success)
    expect(accepted).toHaveLength(visitors.length - 1)
    expect(visitors.at(-1)?.contact).toEqual({ name: '', email: '', phone: '' })
  })

  it('já compraram lugares que o mapa mostra como ocupados', () => {
    const seatIds = boughtSeatIds(visitors)
    expect(seatIds.length).toBeGreaterThan(0)
    expect(seatIds.every((id) => getSeat(id).isTaken)).toBe(true)
  })

  it('não dividem o mesmo lugar', () => {
    const seatIds = boughtSeatIds(visitors)
    expect(new Set(seatIds).size).toBe(seatIds.length)
  })
})

describe('compras', () => {
  it('entra só para quem comprou, da mais nova para a mais antiga', () => {
    const [updatedRita, updatedCaio] = addPurchase(visitors, rita.id, purchase)
    expect(updatedRita?.purchases).toEqual([purchase, ...rita.purchases])
    expect(updatedCaio).toBe(caio)
  })

  it('separa o próximo show dos que já passaram', () => {
    expect(isUpcoming(purchase)).toBe(true)
    expect(rita.purchases.map(isUpcoming)).toEqual([true, false, false])
  })

  it('descreve o ingresso com um QR Code sem dados pessoais', () => {
    const ticket = describePurchase(purchase)
    expect(ticket).toMatchObject({ code: 'C16A4829', seatNames: 'C4 e G1', seat: getSeat('G1') })
    expect(ticket.total).toMatch(/R\$\s140/)
    expect(ticket.seatDetails).toBe('Fila C, lugar 4; fila G, lugar 1')
    expect(ticket.qrCode.split('\n')).toEqual([
      'Fila A, ingresso de demonstração',
      'Quarteto Meia-Luz',
      'Sexta, 22 de janeiro de 2027, 20h30',
      'Sala Aurora',
      'C4 e G1',
      'Código C16A4829',
    ])
  })
})
