import { expect, it } from 'vitest'
import { BEAT_SECONDS, renderQuartet } from './quartet'

const SAMPLE_RATE = 8000
const parts = renderQuartet(SAMPLE_RATE)
const peak = (samples: Float32Array) => samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0)

it('grava um trecho por músico, todos com a mesma duração de 8 compassos', () => {
  expect(parts).toHaveLength(4)
  for (const part of parts) expect(part.length).toBe(Math.round(16 * BEAT_SECONDS * SAMPLE_RATE))
})

it('gera som de verdade, sem estourar nem deixar amostra inválida', () => {
  for (const part of parts) {
    expect(part.every(Number.isFinite)).toBe(true)
    expect(peak(part)).toBeGreaterThan(0.2)
    expect(peak(part)).toBeLessThanOrEqual(1)
  }
})

it('emenda o fim no começo para repetir sem estalo', () => {
  for (const part of parts.slice(1)) {
    const jump = Math.abs((part[0] ?? 1) - (part.at(-1) ?? 0))
    expect(jump).toBeLessThan(peak(part) * 0.35)
  }
})

it('afina o clarinete: a nota longa do fim é um lá', () => {
  const clarinet = parts[2] ?? new Float32Array()
  const start = Math.round(14.2 * BEAT_SECONDS * SAMPLE_RATE)
  const note = clarinet.slice(start, start + SAMPLE_RATE / 4)
  const crossings = note.filter((sample, index) => sample >= 0 && (note[index - 1] ?? 0) < 0).length
  expect(crossings * 4).toBeGreaterThan(425)
  expect(crossings * 4).toBeLessThan(455)
})
