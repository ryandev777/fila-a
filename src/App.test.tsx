import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { gateway } from './models/gateway'
import { GatewayError } from './models/gateway/errors'

vi.stubGlobal('CSS', { escape: (name: string) => name })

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

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name })
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name)
const title = (name: string) => screen.getByRole('heading', { name })

const goToCustomer = async () => {
  render(<App />)
  await userEvent.click(seat(/Fila C, lugar 4/))
  await userEvent.click(seat(/Fila G, lugar 1/))
  await userEvent.click(button('Continuar'))
}

const goToReview = async () => {
  await goToCustomer()
  await userEvent.type(field('Nome'), 'Rita Prado')
  await userEvent.type(field('E-mail'), 'rita@exemplo.com')
  await userEvent.type(field('Celular com DDD'), '11912345678')
  await userEvent.click(button('Revisar pedido'))
  await screen.findByRole('heading', { name: 'Confira o pedido' })
}

describe('dados de quem compra', () => {
  it('só deixa continuar com um lugar escolhido', async () => {
    render(<App />)
    expect(button('Continuar').disabled).toBe(true)
    await userEvent.click(seat(/Fila C, lugar 4/))
    expect(button('Continuar').disabled).toBe(false)
  })

  it('abre com o foco no título e mostra os lugares e o total', async () => {
    await goToCustomer()
    expect(document.activeElement).toBe(title('Seus dados'))
    expect(screen.getByText('C4 e G1')).toBeTruthy()
    expect(total()).toMatch(/R\$\s140/)
  })

  it('mostra o erro junto de cada campo e leva o foco ao primeiro inválido', async () => {
    await goToCustomer()
    await userEvent.type(field('Nome'), 'Rita Prado')
    await userEvent.click(button('Revisar pedido'))

    expect(document.activeElement).toBe(field('E-mail'))
    expect(field('Nome').getAttribute('aria-invalid')).toBe('false')
    for (const [name, message] of [
      ['E-mail', /e-mail completo/],
      ['Celular com DDD', /DDD e os 9 números/],
    ] as const) {
      const input = field(name)
      expect(input.getAttribute('aria-invalid')).toBe('true')
      expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toMatch(message)
    }
  })

  it('formata o celular ao sair do campo', async () => {
    await goToCustomer()
    await userEvent.type(field('Celular com DDD'), '+55 11 912345678')
    await userEvent.tab()
    expect(field('Celular com DDD').value).toBe('(11) 91234-5678')
  })

  it('guarda lugares e dados ao trocar de lugar', async () => {
    await goToCustomer()
    await userEvent.type(field('Nome'), 'Rita Prado')
    await userEvent.click(button('Trocar lugares'))
    expect(document.activeElement).toBe(title('Quarteto Meia-Luz'))
    expect(seat(/Fila C, lugar 4/).checked).toBe(true)

    await userEvent.click(button('Continuar'))
    expect(field('Nome').value).toBe('Rita Prado')
  })
})

describe('revisão do pedido', () => {
  it('confere lugares, show, dados e total', async () => {
    await goToReview()
    expect(document.activeElement).toBe(title('Confira o pedido'))
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringMatching(/Fila C, lugar 4.*4 metros.*90/),
      expect.stringMatching(/Fila G, lugar 1.*8 metros.*50/),
    ])
    const main = within(screen.getByRole('main'))
    for (const text of [/22 de janeiro de 2027/, 'Rita Prado', 'rita@exemplo.com', '(11) 91234-5678'])
      expect(main.getByText(text)).toBeTruthy()
    expect(total()).toMatch(/R\$\s140/)
  })

  it('volta aos dados preenchidos para corrigir', async () => {
    await goToReview()
    await userEvent.click(button('Alterar dados'))
    expect(field('Nome').value).toBe('Rita Prado')
    expect(field('Celular com DDD').value).toBe('(11) 91234-5678')

    await userEvent.clear(field('Nome'))
    await userEvent.type(field('Nome'), 'Rita Lima')
    await userEvent.click(button('Revisar pedido'))
    expect(await screen.findByText('Rita Lima')).toBeTruthy()
  })
})

describe('geração do Pix', () => {
  afterEach(() => vi.restoreAllMocks())

  it('avisa em todas as telas que nenhum pagamento é real', async () => {
    render(<App />)
    const notice = () => screen.getByRole('complementary', { name: 'Ambiente' }).textContent
    expect(notice()).toMatch(/Demonstração/)
    await userEvent.click(seat(/Fila C, lugar 4/))
    await userEvent.click(button('Continuar'))
    expect(notice()).toMatch(/Demonstração/)
  })

  it('mostra o código simulado depois de gerar', async () => {
    const create = vi.spyOn(gateway, 'create').mockImplementation(async ({ reference, totalCents }) => ({
      id: 'payments_1',
      reference,
      totalCents,
      pixCode: 'SIMULATED_PIX_NOT_PAYABLE_payments_1',
    }))
    await goToReview()
    await userEvent.click(button('Gerar Pix'))

    expect(document.activeElement).toBe(await screen.findByRole('heading', { name: 'Pague com Pix' }))
    expect(screen.getByText('SIMULATED_PIX_NOT_PAYABLE_payments_1')).toBeTruthy()
    expect(create.mock.calls[0]?.[0]).toMatchObject({ totalCents: 14000, name: 'Rita Prado' })
  })

  it('trava o pedido enquanto o Pix é gerado', async () => {
    vi.spyOn(gateway, 'create').mockReturnValue(new Promise(() => {}))
    await goToReview()
    await userEvent.click(button('Gerar Pix'))

    expect(button('Gerando o Pix').getAttribute('aria-disabled')).toBe('true')
    expect(button('Trocar lugares').disabled).toBe(true)
    expect(button('Alterar dados').disabled).toBe(true)
    expect(screen.getByRole('status').textContent).toBe('Gerando o Pix.')
  })

  it.each([
    ['unavailable', /fora do ar/, 'Tentar de novo'],
    ['authentication', /token/, 'Tentar de novo'],
    ['timeout', /não dá para saber/i, 'Gerar outro Pix'],
    ['network', /não dá para saber/i, 'Gerar outro Pix'],
  ] as const)('explica a falha %s, mantém o pedido e oferece o próximo passo', async (kind, message, label) => {
    vi.spyOn(gateway, 'create').mockRejectedValueOnce(new GatewayError(kind))
    await goToReview()
    await userEvent.click(button('Gerar Pix'))

    expect((await screen.findByRole('alert')).textContent).toMatch(message)
    expect(screen.getByText('rita@exemplo.com')).toBeTruthy()
    expect(button(label).getAttribute('aria-disabled')).toBe('false')
  })

  it('mostra quanto falta para tentar de novo depois do limite', async () => {
    const create = vi.spyOn(gateway, 'create').mockRejectedValueOnce(new GatewayError('rateLimit', 12))
    await goToReview()
    await userEvent.click(button('Gerar Pix'))

    const waiting = await screen.findByRole('button', { name: /Espere 1[12] s/ })
    expect(waiting.getAttribute('aria-disabled')).toBe('true')
    await userEvent.click(waiting)
    expect(create).toHaveBeenCalledTimes(1)
  })
})
