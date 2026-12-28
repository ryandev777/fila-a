import { describe, expect, it } from 'vitest'
import { calculateTotalCents, rows, toggleSeat } from './seating'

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
})
