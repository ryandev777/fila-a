import { describe, expect, it } from 'vitest'
import {
  calculateTotalCents,
  describeRows,
  describeSeats,
  getSeat,
  markAsTaken,
  rows,
  toggleSeat,
} from './seating'

const seats = rows.flatMap((row) => row.seats)

describe('sala', () => {
  it('tem 42 lugares com identificação única', () => {
    expect(new Set(seats.map((seat) => seat.id)).size).toBe(42)
  })

  it('nunca cobra mais de quem fica mais longe do palco', () => {
    const byDistance = rows.toSorted((a, b) => a.distanceInMeters - b.distanceInMeters)
    const prices = byDistance.map((row) => row.priceCents)
    expect(prices).toEqual(prices.toSorted((a, b) => b - a))
    expect(new Set(prices)).toEqual(new Set([9000, 7000, 5000]))
  })
})

describe('posição do lugar', () => {
  it('mede a distância do centro em poltronas, para os dois lados', () => {
    expect(['C1', 'C6', 'D3'].map((id) => getSeat(id).offsetFromCenter)).toEqual([-2.5, 2.5, 0])
  })

  it('fica a um metro a mais do palco a cada fila', () => {
    expect(['A1', 'B2', 'H5'].map((id) => getSeat(id).distanceInMeters)).toEqual([2, 3, 9])
  })
})

describe('escolha de lugares', () => {
  const fiveSeats = ['C3', 'C4', 'C5', 'C6', 'D5']

  it('põe o lugar livre no fim da escolha', () => {
    expect(toggleSeat(['C4'], 'C5')).toEqual(['C4', 'C5'])
  })

  it('tira o lugar tocado de novo', () => {
    expect(toggleSeat(['C4', 'C5'], 'C4')).toEqual(['C5'])
  })

  it('recusa lugar ocupado', () => {
    expect(toggleSeat(['C4'], 'C2')).toEqual(['C4'])
  })

  it('recusa lugar que não existe', () => {
    expect(toggleSeat(['C4'], 'Z9')).toEqual(['C4'])
  })

  it('recusa o sexto lugar', () => {
    expect(toggleSeat(fiveSeats, 'G1')).toEqual(fiveSeats)
  })

  it('deixa tirar um lugar quando já há cinco', () => {
    expect(toggleSeat(fiveSeats, 'D5')).toEqual(['C3', 'C4', 'C5', 'C6'])
  })
})

describe('total', () => {
  it('soma o preço de cada fila', () => {
    expect(calculateTotalCents(['C4', 'D5', 'G1'])).toBe(21000)
  })

  it('é zero sem lugar escolhido', () => {
    expect(calculateTotalCents([])).toBe(0)
  })

  it('falha em vez de cobrar a menos por um lugar que não existe', () => {
    expect(() => calculateTotalCents(['C4', 'Z9'])).toThrow('Z9')
  })
})

describe('nomes dos lugares', () => {
  it('junta os códigos como se fala', () => {
    expect(describeSeats(['C4'])).toBe('C4')
    expect(describeSeats(['C4', 'C5', 'D5'])).toBe('C4, C5 e D5')
  })
})

describe('lugares comprados nesta visita', () => {
  it('passam a aparecer ocupados sem mudar os outros', () => {
    const taken = (map: typeof rows) =>
      map.flatMap((row) => row.seats.filter((seat) => seat.isTaken).map((seat) => seat.id))
    expect(taken(markAsTaken(rows, ['C4', 'G1']))).toEqual(
      expect.arrayContaining([...taken(rows), 'C4', 'G1']),
    )
    expect(taken(markAsTaken(rows, ['C4', 'G1']))).toHaveLength(taken(rows).length + 2)
  })
})

it.each([
  [['C4'], 'Fila C, lugar 4'],
  [['C4', 'C5'], 'Fila C, lugares 4 e 5'],
  [['G1', 'C5', 'C4'], 'Fila G, lugar 1; fila C, lugares 4 e 5'],
])('descreve %j por fila', (seatIds, text) => {
  expect(describeRows(seatIds)).toBe(text)
})
