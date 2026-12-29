import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'

vi.stubGlobal('CSS', { escape: (name: string) => name })

const seat = (name: RegExp) => screen.getByRole<HTMLInputElement>('checkbox', { name })
const button = (name: string) => screen.getByRole('button', { name })
const replaceInNavigator = (name: 'share' | 'clipboard', value: unknown) =>
  Object.defineProperty(navigator, name, { value, configurable: true })

afterEach(() => {
  Reflect.deleteProperty(navigator, 'share')
  Reflect.deleteProperty(navigator, 'clipboard')
  history.replaceState(null, '', '/')
})

describe('quem recebe o convite', () => {
  const openInvite = (query: string) => {
    history.replaceState(null, '', `/${query}`)
    render(<App />)
  }

  it('encontra a poltrona escolhida ao lado de quem chamou', async () => {
    openInvite('?lugar=C6&com=C4-C5')
    expect(seat(/Fila C, lugar 6/).checked).toBe(true)
    expect(seat(/Fila C, lugar 4, de quem chamou você/).disabled).toBe(true)
    expect(screen.getByRole('region', { name: 'Convite' }).textContent).toMatch(/C6.*C4 e C5/)
    expect(screen.getByRole('figure').textContent).toContain('Vista da C6')

    await userEvent.click(button('Continuar'))
    expect(screen.getByLabelText<HTMLInputElement>('Nome').value).toBe('')
  })

  it('vê a loja de sempre quando o link não vale', () => {
    openInvite('?lugar=H1&com=C4')
    expect(screen.queryByRole('region', { name: 'Convite' })).toBeNull()
    expect(screen.queryByRole('checkbox', { checked: true })).toBeNull()
    expect(seat(/Fila D, lugar 3, já é seu/).disabled).toBe(true)
  })
})

describe('quem chama', () => {
  const invite = async () => {
    render(<App />)
    await userEvent.click(screen.getByRole('button', { name: /^Ingressos/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Chamar alguém.*D2/ }))
  }
  const link = 'http://localhost:3000/?lugar=D2&com=D3-D4'

  it('abre o compartilhamento do aparelho', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    replaceInNavigator('share', share)
    await invite()
    expect(share).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ url: link }))
    expect(screen.queryByText(/Link copiado/)).toBeNull()
  })

  it('copia o link quando o aparelho não compartilha', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    replaceInNavigator('clipboard', { writeText })
    await invite()
    expect(writeText).toHaveBeenCalledExactlyOnceWith(link)
    expect(await screen.findByText(/Link copiado/)).toBeTruthy()
  })

  it('mostra o link quando também não dá para copiar', async () => {
    replaceInNavigator('clipboard', { writeText: vi.fn().mockRejectedValue(new Error('sem permissão')) })
    await invite()
    expect(await screen.findByText(link)).toBeTruthy()
  })

  it('não reclama quando a pessoa desiste de compartilhar', async () => {
    replaceInNavigator('share', vi.fn().mockRejectedValue(new DOMException('desistiu', 'AbortError')))
    await invite()
    expect(screen.queryByText(link)).toBeNull()
  })
})
