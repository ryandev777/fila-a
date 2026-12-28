import { describe, expect, it } from 'vitest'
import { findSeatsTogether, seatPriceRange } from './seatFinder'
import { calculateTotalCents, isValidSelection, markAsTaken, rows } from './seating'

const find = (count: number, seatBudgetCents: number, bought: string[] = []) =>
  findSeatsTogether(markAsTaken(rows, bought), count, seatBudgetCents)

describe('lugares juntos', () => {
  it('oferece primeiro o grupo mais perto do palco e do centro', () => {
    expect(find(2, 9000)[0]).toEqual(['B2', 'B3'])
    expect(find(3, 9000)[0]).toEqual(['B2', 'B3', 'B4'])
    expect(find(1, 9000)[0]).toEqual(['B3'])
  })

  it('respeita quanto a pessoa quer gastar', () => {
    expect(find(3, 7000)[0]).toEqual(['E2', 'E3', 'E4'])
    expect(find(3, 6000)[0]).toEqual(['G1', 'G2', 'G3'])
    for (const seatIds of find(4, 7000)) expect(calculateTotalCents(seatIds)).toBeLessThanOrEqual(4 * 7000)
  })

  it('dá no máximo uma opção por fila, sempre lado a lado e à venda', () => {
    for (const count of [1, 2, 3, 4, 5]) {
      const options = find(count, 9000)
      const letters = options.map(([first]) => first?.charAt(0))
      expect(new Set(letters).size).toBe(letters.length)
      for (const seatIds of options) {
        expect(isValidSelection(seatIds)).toBe(true)
        expect(seatIds).toHaveLength(count)
        const numbers = seatIds.map((id) => Number(id.slice(1)))
        expect(Math.max(...numbers) - Math.min(...numbers)).toBe(count - 1)
      }
    }
  })

  it('pula os lugares comprados e devolve vazio quando não há grupo', () => {
    expect(find(5, 9000).map(([first]) => first)).toEqual(['E1', 'H1'])
    expect(find(5, 5000, ['H3'])).toEqual([])
  })

  it('conhece o menor e o maior preço da sala', () => {
    expect(seatPriceRange).toEqual({ min: 5000, max: 9000 })
  })
})
