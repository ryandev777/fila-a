import { act, renderHook } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { playQuartet } from '../models/quartetPlayer'
import { getSeat } from '../models/seating'
import { useListening } from './useListening'

vi.mock('../models/quartetPlayer')

const player = { moveTo: vi.fn(), stop: vi.fn() }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(playQuartet).mockReturnValue(player)
})

const listen = () =>
  renderHook(({ seatId }) => useListening(getSeat(seatId)), { initialProps: { seatId: 'C4' } })

it('só toca depois do clique e para no segundo', () => {
  const { result } = listen()
  expect(playQuartet).not.toHaveBeenCalled()
  act(() => result.current.toggle())
  expect(result.current.isPlaying).toBe(true)
  expect(playQuartet).toHaveBeenCalledExactlyOnceWith(getSeat('C4'))
  act(() => result.current.toggle())
  expect(result.current.isPlaying).toBe(false)
  expect(player.stop).toHaveBeenCalledOnce()
})

it('acompanha a poltrona sem recomeçar a música', () => {
  const { result, rerender } = listen()
  act(() => result.current.toggle())
  rerender({ seatId: 'H1' })
  expect(player.moveTo).toHaveBeenLastCalledWith(getSeat('H1'))
  expect(playQuartet).toHaveBeenCalledOnce()
})

it('silencia quando a tela fecha', () => {
  const { result, unmount } = listen()
  act(() => result.current.toggle())
  unmount()
  expect(player.stop).toHaveBeenCalledOnce()
})
