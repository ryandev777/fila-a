import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useConnection } from './useConnection'

const go = (state: 'online' | 'offline') => act(() => void window.dispatchEvent(new Event(state)))

afterEach(() => vi.restoreAllMocks())

test('avisa ao abrir sem internet', () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  expect(renderHook(useConnection).result.current.isOffline).toBe(true)
})

test('avisa quando a internet cai, some quando volta e pode ser dispensado', () => {
  const { result } = renderHook(useConnection)
  expect(result.current.isOffline).toBe(false)
  go('offline')
  expect(result.current.isOffline).toBe(true)
  go('online')
  expect(result.current.isOffline).toBe(false)
  go('offline')
  act(() => result.current.dismiss())
  expect(result.current.isOffline).toBe(false)
})
