import { describe, expect, it } from 'vitest'
import { createInvite, readInvite, writeInvite } from './invite'

describe('convite para o lugar ao lado', () => {
  it('escolhe um lugar livre, vizinho e na mesma fila', () => {
    expect(createInvite(['C4'], [])).toEqual({ seatId: 'C3', hostIds: ['C4'] })
    expect(createInvite(['C4'], ['C3'])?.seatId).toBe('C5')
    expect(createInvite(['C4', 'C5'], ['C3'])?.seatId).toBe('C6')
    expect(createInvite(['C1', 'G1'], [])?.seatId).toBe('G2')
  })

  it('não existe quando os vizinhos estão ocupados', () => {
    expect(createInvite(['C1'], [])).toBeUndefined()
    expect(createInvite(['C4'], ['C3', 'C5'])).toBeUndefined()
  })

  it('vai e volta pelo link, só com os números das poltronas', () => {
    const invite = { seatId: 'C6', hostIds: ['C4', 'C5'] }
    expect(writeInvite(invite)).toBe('?lugar=C6&com=C4-C5')
    expect(readInvite(writeInvite(invite))).toEqual(invite)
  })

  it.each([
    ['sem convite', ''],
    ['sem quem chamou', '?lugar=C5'],
    ['sem o lugar', '?com=C4'],
    ['com poltrona que não existe', '?lugar=C5&com=C4-Z9'],
    ['com lugar já ocupado', '?lugar=C2&com=C3'],
    ['com lugar longe de quem chamou', '?lugar=H1&com=C4'],
    ['com lugar igual ao de quem chamou', '?lugar=C4&com=C4-C5'],
    ['com poltrona repetida', '?lugar=C5&com=C4-C4'],
    ['com mais lugares do que uma compra aceita', '?lugar=C3&com=C4-C5-C6-G1-G2-G3'],
    ['com código no lugar do número', '?lugar=<script>&com=C4'],
  ])('ignora um link %s', (_, query) => {
    expect(readInvite(query)).toBeUndefined()
  })
})
