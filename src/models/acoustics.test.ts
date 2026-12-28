import { expect, it } from 'vitest'
import { hearFrom } from './acoustics'
import { getSeat, rows } from './seating'

const hear = (seatId: string) => hearFrom(getSeat(seatId))
const loudness = (seatId: string) => hear(seatId).reduce((sum, { gain }) => sum + gain, 0)
const width = (seatId: string) => {
  const pans = hear(seatId).map(({ pan }) => pan)
  return Math.max(...pans) - Math.min(...pans)
}

it('fica mais suave, estreito e abafado conforme a fila se afasta', () => {
  const middle = ['A3', 'B3', 'C3', 'D3', 'E3', 'F3', 'G3', 'H3']
  middle.slice(1).forEach((seatId, index) => {
    const ahead = middle[index] ?? ''
    expect(loudness(seatId)).toBeLessThan(loudness(ahead))
    expect(hear(seatId)[0]?.cutoff).toBeLessThan(hear(ahead)[0]?.cutoff ?? 0)
  })
  expect(width('H3')).toBeLessThan(width('A3') / 2)
})

it('traz para perto o instrumento que está na frente da poltrona', () => {
  const [pandeiro, , , baixo] = hear('A1')
  expect(pandeiro?.gain).toBeGreaterThan(baixo?.gain ?? 1)
  const [farPandeiro, , , nearBaixo] = hear('A4')
  expect(nearBaixo?.gain).toBeGreaterThan(farPandeiro?.gain ?? 1)
  expect(hear('C1').every(({ pan }, index) => index === 0 || pan > 0)).toBe(true)
})

it('nunca passa dos limites do áudio em nenhuma poltrona', () => {
  for (const seat of rows.flatMap((row) => row.seats))
    for (const { gain, pan, cutoff } of hearFrom(seat)) {
      expect(gain).toBeGreaterThan(0)
      expect(gain).toBeLessThanOrEqual(1)
      expect(Math.abs(pan)).toBeLessThanOrEqual(1)
      expect(cutoff).toBeGreaterThan(2000)
    }
})
