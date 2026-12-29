import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { getSeat, markAsTaken, rows } from '../models/seating'
import { useSeatView } from './useSeatView'

const openScreens = (matching: string[]) =>
  vi.stubGlobal('matchMedia', (query: string) =>
    Object.assign(new EventTarget(), { matches: matching.some((part) => query.includes(part)) }),
  )

const marks = { selectedIds: [], ownIds: [], hostIds: [] }

const renderView = (seatId = 'C4', isReady = true) =>
  renderHook((props) => useSeatView({ rows, marks, isReady: props.isReady, seat: getSeat(props.seatId) }), {
    initialProps: { seatId, isReady },
  })

describe('onde o 3D aparece', () => {
  it('no celular, só com a vista aberta', () => {
    openScreens([])
    const { result } = renderView()
    expect(result.current.inlineTheater).toBeUndefined()
    expect(result.current.theater).toBeUndefined()
    act(() => result.current.open())
    expect(result.current.theater).toBeDefined()
    expect(result.current.inlineTheater).toBeUndefined()
  })

  it('na tela larga, ao lado do mapa, depois que a cortina do desenho abre', () => {
    openScreens(['min-width'])
    const { result, rerender } = renderView('C4', false)
    expect(result.current.inlineTheater).toBeUndefined()
    rerender({ seatId: 'C4', isReady: true })
    expect(result.current.inlineTheater).toBeDefined()
  })

  it('usa uma cena por vez', () => {
    openScreens(['min-width'])
    const { result } = renderView()
    act(() => result.current.open())
    expect(result.current.inlineTheater).toBeUndefined()
    act(() => result.current.close())
    expect(result.current.inlineTheater).toBeDefined()
  })
})

describe('quando o 3D falha', () => {
  it('fica no desenho e tenta de novo na próxima abertura', () => {
    openScreens(['min-width'])
    const { result } = renderView()
    act(() => result.current.inlineTheater?.onFail())
    expect(result.current.inlineTheater).toBeUndefined()
    act(() => result.current.open())
    expect(result.current.theater).toBeDefined()
    act(() => result.current.theater?.onFail())
    expect(result.current.theater).toBeUndefined()
    expect(result.current.isOpen).toBe(true)
  })
})

describe('o que a cena recebe', () => {
  it('a vista da poltrona e o pedido de menos movimento', () => {
    openScreens(['min-width', 'reduced-motion'])
    const { result, rerender } = renderView()
    const eyeFrom = () => result.current.inlineTheater?.view.eye
    const fromC4 = eyeFrom()
    expect(result.current.inlineTheater?.isStill).toBe(true)
    rerender({ seatId: 'H1', isReady: true })
    expect(eyeFrom()).not.toEqual(fromC4)
    expect(result.current.description).toContain('Fila H')
  })

  it('avisa quando a poltrona já foi comprada', () => {
    const isFree = (map: typeof rows) =>
      renderHook(() => useSeatView({ rows: map, marks, isReady: true, seat: getSeat('C4') })).result.current
        .isFree
    expect(isFree(rows)).toBe(true)
    expect(isFree(markAsTaken(rows, ['C4']))).toBe(false)
  })
})
