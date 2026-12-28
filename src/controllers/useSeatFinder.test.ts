import { act, renderHook } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { markAsTaken, rows } from '../models/seating'
import { useSeatFinder } from './useSeatFinder'

const setUp = (bought: string[] = []) => {
  const onFind = vi.fn<(seatIds: string[]) => void>()
  const { result } = renderHook(() => useSeatFinder(markAsTaken(rows, bought), onFind))
  return { onFind, finder: () => result.current }
}

it('não mexe na escolha antes de a pessoa dizer quantos são', () => {
  const { onFind, finder } = setUp()
  expect(finder().count).toBeUndefined()
  act(() => finder().onBudget(5000))
  expect(onFind).not.toHaveBeenCalled()
})

it('escolhe o melhor grupo e refaz a busca quando o valor muda', () => {
  const { onFind, finder } = setUp()
  act(() => finder().onCount(3))
  expect(onFind).toHaveBeenLastCalledWith(['B2', 'B3', 'B4'])
  expect(finder().budget).toMatch(/R\$\s270/)
  act(() => finder().onBudget(7000))
  expect(onFind).toHaveBeenLastCalledWith(['E2', 'E3', 'E4'])
  expect(finder().budget).toMatch(/R\$\s210/)
})

it('percorre as opções e volta à primeira', () => {
  const { onFind, finder } = setUp()
  act(() => finder().onCount(5))
  expect(finder().hasOthers).toBe(true)
  act(() => finder().onNext())
  expect(onFind).toHaveBeenLastCalledWith(['H1', 'H2', 'H3', 'H4', 'H5'])
  act(() => finder().onNext())
  expect(onFind).toHaveBeenLastCalledWith(['E1', 'E2', 'E3', 'E4', 'E5'])
})

it('avisa quando não há grupo e limpa a escolha', () => {
  const { onFind, finder } = setUp(['H3'])
  act(() => finder().onCount(5))
  act(() => finder().onBudget(5000))
  expect(finder().isEmpty).toBe(true)
  expect(onFind).toHaveBeenLastCalledWith([])
})

it('esquece a busca ao recomeçar', () => {
  const { finder } = setUp()
  act(() => finder().onCount(2))
  act(() => finder().reset())
  expect(finder().count).toBeUndefined()
  expect(finder().isEmpty).toBe(false)
})
