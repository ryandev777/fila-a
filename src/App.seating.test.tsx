import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { playQuartet } from './models/quartetPlayer'
import { getSeat } from './models/seating'

vi.mock('./models/quartetPlayer')

vi.stubGlobal('CSS', { escape: (name: string) => name })

const player = { moveTo: vi.fn(), stop: vi.fn() }

beforeEach(() => {
  vi.clearAllMocks()
  vi.mocked(playQuartet).mockReturnValue(player)
  render(<App />)
})

const seat = (name: string) => screen.getByRole<HTMLInputElement>('checkbox', { name: new RegExp(name) })
const button = (name: RegExp | string) => screen.getByRole('button', { name })
const chosen = () =>
  screen
    .getAllByRole<HTMLInputElement>('checkbox')
    .filter(({ checked }) => checked)
    .map((input) => input.getAttribute('aria-label')?.replace(/, R\$.*/, ''))

describe('ouvir do seu lugar', () => {
  it('toca da poltrona apontada, acompanha a troca e para', async () => {
    await userEvent.click(button('Ouvir da C4'))
    expect(playQuartet).toHaveBeenCalledExactlyOnceWith(getSeat('C4'))
    await userEvent.hover(seat('Fila H, lugar 1'))
    expect(player.moveTo).toHaveBeenLastCalledWith(getSeat('H1'))
    await userEvent.click(button('Parar o som'))
    expect(player.stop).toHaveBeenCalledOnce()
    expect(button('Ouvir da H1')).toBeTruthy()
  })

  it('para a música quando a pessoa segue para os dados', async () => {
    await userEvent.click(button('Ouvir da C4'))
    await userEvent.click(seat('Fila C, lugar 4'))
    await userEvent.click(button('Continuar'))
    expect(player.stop).toHaveBeenCalledOnce()
  })

  it('para a música quando a pessoa abre os ingressos', async () => {
    await userEvent.click(button('Ouvir da C4'))
    await userEvent.click(button(/^Ingressos/))
    expect(player.stop).toHaveBeenCalledOnce()
  })
})

describe('lugares juntos', () => {
  const people = (name: string) => screen.getByRole('radio', { name })
  const budget = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Gastar até' })

  it('escolhe os lugares, mostra a vista deles e respeita o valor', async () => {
    expect(screen.queryByRole('slider')).toBeNull()
    await userEvent.click(people('3 lugares'))
    expect(chosen()).toEqual(['Fila B, lugar 2', 'Fila B, lugar 3', 'Fila B, lugar 4'])
    expect(screen.getByRole('figure').textContent).toContain('Vista da B3')
    expect(budget().getAttribute('aria-valuetext')).toMatch(/R\$\s270/)

    fireEvent.change(budget(), { target: { value: '7000' } })
    expect(chosen()).toEqual(['Fila E, lugar 2', 'Fila E, lugar 3', 'Fila E, lugar 4'])
    expect(screen.getByText('Total').nextElementSibling?.textContent).toMatch(/R\$\s210/)
  })

  it('mostra outra opção quando a pessoa pede', async () => {
    await userEvent.click(people('5 lugares'))
    await userEvent.click(button('Ver outra opção'))
    expect(chosen()).toHaveLength(5)
    expect(chosen()[0]).toBe('Fila H, lugar 1')
  })

  it('guarda a busca ao voltar para o mapa', async () => {
    await userEvent.click(people('5 lugares'))
    fireEvent.change(budget(), { target: { value: '5000' } })
    expect(chosen()).toHaveLength(5)
    await userEvent.click(button('Continuar'))
    await userEvent.click(button('Trocar lugares'))
    expect(people('5 lugares')).toHaveProperty('checked', true)
  })
})
