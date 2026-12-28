import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'

const seat = (name: RegExp) => screen.getByRole<HTMLInputElement>('checkbox', { name })
const total = () => screen.getByText('Total').nextElementSibling?.textContent

const chooseFive = async () => {
  for (const number of [3, 4, 5, 6]) await userEvent.click(seat(new RegExp(`Fila C, lugar ${number}`)))
  await userEvent.click(seat(/Fila D, lugar 5/))
}

describe('mapa de lugares', () => {
  it('soma ao total o lugar escolhido', async () => {
    render(<App />)
    await userEvent.click(seat(/Fila C, lugar 4, R\$\s90/))
    await userEvent.click(seat(/Fila G, lugar 1, R\$\s50/))

    expect(seat(/Fila C, lugar 4/).checked).toBe(true)
    expect(total()).toMatch(/R\$\s140/)
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/Fila C, lugar 4.*90/),
      expect.stringMatching(/Fila G, lugar 1.*50/),
    ])
  })

  it('tira do total o lugar desmarcado', async () => {
    render(<App />)
    await userEvent.click(seat(/Fila C, lugar 4/))
    await userEvent.click(seat(/Fila C, lugar 4/))
    expect(seat(/Fila C, lugar 4/).checked).toBe(false)
    expect(total()).toMatch(/R\$\s0/)
  })

  it('não deixa escolher lugar ocupado', () => {
    render(<App />)
    expect(seat(/Fila C, lugar 2, ocupado/).disabled).toBe(true)
  })

  it('avisa o limite e recusa o sexto lugar', async () => {
    render(<App />)
    await chooseFive()
    await userEvent.click(seat(/Fila H, lugar 1/))
    expect(seat(/Fila H, lugar 1/).checked).toBe(false)
    expect(screen.getByRole('status').textContent).toContain('limite de 5 lugares')
  })

  it('mostra o palco visto do lugar apontado ou em foco antes da escolha', async () => {
    render(<App />)
    const caption = () => screen.getByRole('figure').textContent
    await userEvent.hover(seat(/Fila H, lugar 3/))
    expect(caption()).toBe('Vista da H3, a 9 metros do palco')

    await userEvent.tab()
    await userEvent.tab()
    expect(caption()).toBe('Vista da A1, a 2 metros do palco')
    expect(seat(/Fila A, lugar 1/).checked).toBe(false)
  })

  it('anuncia a escolha para leitor de tela', async () => {
    render(<App />)
    await userEvent.click(seat(/Fila C, lugar 4/))
    await userEvent.click(seat(/Fila C, lugar 5/))
    expect(screen.getByRole('status').textContent).toMatch(/C4 e C5.*R\$\s180/)
  })
})
