import { describe, expect, it } from 'vitest'
import {
  describeView,
  fieldOfView,
  fillStalls,
  hall,
  neighborsOf,
  placeSeat,
  turnGaze,
  viewFrom,
} from './auditorium'
import { getSeat, markAsTaken, rows, type Seat } from './seating'

const HEAD_HEIGHT = 1.2
const ahead = { yaw: 0, pitch: 0 }

const seats = rows.flatMap((row) => row.seats)
const degrees = (radians: number) => (radians * 180) / Math.PI

describe('vista de cada poltrona', () => {
  it('é diferente em cada um dos 42 lugares', () => {
    const views = seats.map((seat) => JSON.stringify(viewFrom(seat)))
    expect(new Set(views).size).toBe(42)
  })

  it('fica mais longe e mais alta a cada fila', () => {
    const [front, middle, back] = ['A2', 'D3', 'H3'].map((id) => viewFrom(getSeat(id)).eye)
    expect(front?.[2]).toBeLessThan(middle?.[2] ?? 0)
    expect(middle?.[2]).toBeLessThan(back?.[2] ?? 0)
    expect(front?.[1]).toBeLessThan(middle?.[1] ?? 0)
    expect(middle?.[1]).toBeLessThan(back?.[1] ?? 0)
  })

  it('fica do mesmo lado da poltrona no mapa', () => {
    expect(viewFrom(getSeat('C1')).eye[0]).toBeLessThan(0)
    expect(viewFrom(getSeat('B3')).eye[0]).toBe(0)
    expect(viewFrom(getSeat('C6')).eye[0]).toBeGreaterThan(0)
  })

  it('começa virada para os músicos', () => {
    expect(viewFrom(getSeat('B3')).yaw).toBe(0)
    expect(viewFrom(getSeat('C1')).yaw).toBeLessThan(0)
    expect(viewFrom(getSeat('C6')).yaw).toBe(-viewFrom(getSeat('C1')).yaw)
    expect(viewFrom(getSeat('A2')).pitch).toBeGreaterThan(viewFrom(getSeat('H3')).pitch)
  })

  it('passa por cima da cabeça de quem senta na frente', () => {
    const waist = hall.stageHeight + 0.7
    for (const [index, row] of rows.entries()) {
      const [, eyeHeight, eyeDistance] = viewFrom(row.seats[0] as Seat).eye
      for (const ahead of rows.slice(0, index)) {
        const [, floor, distance] = placeSeat(ahead.seats[0] as Seat).position
        const progress = (eyeDistance - distance) / (eyeDistance + hall.musiciansDepth)
        expect(eyeHeight + (waist - eyeHeight) * progress).toBeGreaterThan(floor + HEAD_HEIGHT)
      }
    }
  })
})

describe('plateia', () => {
  const marks = { selectedIds: ['B3'], ownIds: ['D3'], hostIds: ['E6'] }
  const stalls = fillStalls(rows, 'C4', marks)
  const at = (seatId: string) => stalls.find(({ id }) => id === seatId)

  it('mostra todas as poltronas, menos a de quem olha', () => {
    expect(stalls).toHaveLength(41)
    expect(at('C4')).toBeUndefined()
  })

  it('senta gente nas ocupadas e distingue quem é quem', () => {
    expect(at('A2')?.sitter).toBe('stranger')
    expect(at('D3')?.sitter).toBe('self')
    expect(at('E6')?.sitter).toBe('host')
    expect(at('B2')?.sitter).toBeUndefined()
  })

  it('acende só as escolhidas', () => {
    expect(stalls.filter(({ isChosen }) => isChosen).map(({ id }) => id)).toEqual(['B3'])
  })
})

describe('olhar em volta', () => {
  it('soma os movimentos', () => {
    const once = turnGaze(ahead, { yaw: 0.2, pitch: 0.1 })
    expect(turnGaze(once, { yaw: 0.2, pitch: -0.1 })).toEqual({ yaw: 0.4, pitch: 0 })
  })

  it('para nos limites de quem está sentado', () => {
    const { yaw, pitch } = turnGaze(ahead, { yaw: 9, pitch: 9 })
    expect(degrees(yaw)).toBeCloseTo(60)
    expect(degrees(pitch)).toBeCloseTo(25)
    const other = turnGaze(ahead, { yaw: -9, pitch: -9 })
    expect(degrees(other.yaw)).toBeCloseTo(-60)
    expect(degrees(other.pitch)).toBeCloseTo(-25)
  })
})

describe('abertura da lente', () => {
  const across = (aspect: number) =>
    2 * degrees(Math.atan(Math.tan((fieldOfView(aspect) * Math.PI) / 360) * aspect))

  it('mostra a mesma largura de palco em telas largas', () => {
    expect(across(1.6)).toBeCloseTo(across(1))
  })

  it('não distorce a imagem no celular em pé', () => {
    expect(fieldOfView(0.4)).toBe(fieldOfView(0.5))
    expect(fieldOfView(0.5)).toBeLessThanOrEqual(80)
  })
})

describe('vizinhos livres', () => {
  const idsAround = (seatId: string, map = rows) => {
    const { left, right, front, back } = neighborsOf(map, getSeat(seatId))
    return [left?.id, right?.id, front?.id, back?.id]
  }

  it('acha o lugar livre mais perto em cada direção', () => {
    expect(idsAround('C4')).toEqual(['C3', 'C5', 'B3', 'D2'])
  })

  it('pula os ocupados e para nas pontas da sala', () => {
    expect(idsAround('C1')).toEqual([undefined, 'C3', 'B2', 'D1'])
    expect(idsAround('H5')).toEqual(['H4', undefined, 'G5', undefined])
    expect(idsAround('A1')).toEqual([undefined, 'A4', undefined, 'B2'])
  })

  it('pula a fila sem lugar livre', () => {
    const full = markAsTaken(rows, ['B2', 'B3', 'B4', 'B5'])
    expect(idsAround('C4', full)[2]).toBe('A4')
  })
})

describe('descrição da vista', () => {
  it.each([
    ['A1', 'Primeira fila, a 2 metros do palco, à esquerda do centro. Ninguém na sua frente.'],
    ['B3', 'Fila B, a 3 metros do palco, bem no centro. Há 1 fila na sua frente, com 2 pessoas.'],
    ['C6', 'Fila C, a 4 metros do palco, à direita do centro. Há 2 filas na sua frente, com 3 pessoas.'],
  ])('conta o que se vê da %s', (seatId, text) => {
    expect(describeView(rows, getSeat(seatId))).toBe(text)
  })
})
