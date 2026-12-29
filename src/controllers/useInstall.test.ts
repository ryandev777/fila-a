import { act, renderHook } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { useInstall } from './useInstall'

const offer = () => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: vi.fn() })
  act(() => void window.dispatchEvent(event))
  return event
}

test('só convida quando o navegador oferece, e no lugar do convite dele', () => {
  const { result } = renderHook(useInstall)
  expect(result.current.isOffered).toBe(false)
  expect(offer().defaultPrevented).toBe(true)
  expect(result.current.isOffered).toBe(true)
})

test('instalar abre a confirmação do navegador uma vez', () => {
  const { result } = renderHook(useInstall)
  const { prompt } = offer()
  act(() => result.current.accept())
  expect(prompt).toHaveBeenCalledOnce()
  expect(result.current.isOffered).toBe(false)
})

test('dispensar ou instalar por fora tira o convite', () => {
  const { result } = renderHook(useInstall)
  offer()
  act(() => result.current.dismiss())
  expect(result.current.isOffered).toBe(false)
  offer()
  act(() => void window.dispatchEvent(new Event('appinstalled')))
  expect(result.current.isOffered).toBe(false)
})
