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
      expect(document.getElementById(input.getAttribute('aria-describedby') ?? '')?.textContent).toMatch(
        message,
      )
    }
  })

  it('põe a máscara no celular enquanto a pessoa digita', async () => {
    await goToCustomer()
    const phone = field('Celular com DDD')
    await userEvent.type(phone, '119')
    expect(phone.value).toBe('(11) 9')
    await userEvent.type(phone, '1234')
    expect(phone.value).toBe('(11) 91234')
    await userEvent.type(phone, '56789')
    expect(phone.value).toBe('(11) 91234-5678')
    await userEvent.type(phone, '{Backspace>9/}')
    expect(phone.value).toBe('(11')

    await userEvent.clear(phone)
    await userEvent.type(phone, '+55 11 912345678')
    expect(phone.value).toBe('(11) 91234-5678')
  })

  it('mantém o cursor no lugar ao corrigir o meio do celular', async () => {
    await goToCustomer()
    const phone = field('Celular com DDD')
    await userEvent.type(phone, '11912345678')
    await userEvent.type(phone, '{Backspace}7', { initialSelectionStart: 7, initialSelectionEnd: 7 })
    expect(phone.value).toBe('(11) 97234-5678')
    expect(phone.selectionStart).toBe(7)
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

const acceptPayments = () =>
  vi.spyOn(gateway, 'create').mockImplementation(async ({ reference, totalCents }) => ({
    id: 'payments_1',
    reference,
    totalCents,
    pixCode: 'SIMULATED_PIX_NOT_PAYABLE_payments_1',
  }))

const goToPix = async () => {
  acceptPayments()
  await goToReview()
  await userEvent.click(button('Gerar Pix'))
  await screen.findByRole('heading', { name: 'Pague com Pix' })
}

afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(navigator, 'clipboard')
})

describe('geração do Pix', () => {
  it('avisa em todas as telas que nenhum pagamento é real', async () => {
    render(<App />)
    const notice = () => screen.getByRole('complementary', { name: 'Ambiente' }).textContent
    expect(notice()).toMatch(/Demonstração/)
    await userEvent.click(seat(/Fila C, lugar 4/))
    await userEvent.click(button('Continuar'))
    expect(notice()).toMatch(/Demonstração/)
  })

  it('mostra o código simulado depois de gerar', async () => {
    const create = acceptPayments()
    await goToReview()
    await userEvent.click(button('Gerar Pix'))

    const heading = await screen.findByRole('heading', { name: 'Pague com Pix' })
    expect(document.activeElement).toBe(heading)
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
  ] as const)(
    'explica a falha %s, mantém o pedido e oferece o próximo passo',
    async (kind, message, label) => {
      vi.spyOn(gateway, 'create').mockRejectedValueOnce(new GatewayError(kind))
      await goToReview()
      await userEvent.click(button('Gerar Pix'))

      expect((await screen.findByRole('alert')).textContent).toMatch(message)
      expect(screen.getByText('rita@exemplo.com')).toBeTruthy()
      expect(button(label).getAttribute('aria-disabled')).toBe('false')
    },
  )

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

describe('Pix aberto', () => {
  const stubClipboard = (writeText: () => Promise<void>) =>
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })

  it('mostra QR Code, prazo, lugares e total', async () => {
    await goToPix()
    expect(screen.getByRole('img', { name: 'QR Code do Pix de teste' })).toBeTruthy()
    expect(screen.getByRole('timer', { name: 'Tempo para pagar' }).textContent).toMatch(/^(10:00|9:5\d)$/)
    expect(screen.getByText('C4 e G1')).toBeTruthy()
    expect(total()).toMatch(/R\$\s140/)
  })

  it('copia o código e avisa', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    stubClipboard(writeText)
    await goToPix()
    await userEvent.click(button('Copiar código'))
    expect(writeText).toHaveBeenCalledWith('SIMULATED_PIX_NOT_PAYABLE_payments_1')
    expect(await screen.findByRole('button', { name: 'Código copiado' })).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('Código copiado.')
  })

  it('explica como copiar à mão quando o navegador não deixa', async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error('bloqueado')))
    await goToPix()
    await userEvent.click(button('Copiar código'))
    await vi.waitFor(() => expect(screen.getByRole('status').textContent).toMatch(/Selecione o código/))
  })

  it('trava as outras ações enquanto espera a gateway', async () => {
    vi.spyOn(gateway, 'resolve').mockReturnValue(new Promise(() => {}))
    await goToPix()
    await userEvent.click(button('Aprovar'))
    for (const name of ['Aprovar', 'Recusar', 'Expirar', 'Cancelar e liberar lugares'])
      expect(button(name).getAttribute('aria-disabled')).toBe('true')
    expect(screen.getByRole('status').textContent).toBe('Esperando a resposta da gateway.')
  })

  it('mantém o Pix aberto quando a ação falha', async () => {
    vi.spyOn(gateway, 'resolve').mockRejectedValueOnce(new GatewayError('timeout'))
    await goToPix()
    await userEvent.click(button('Aprovar'))
    expect((await screen.findByRole('alert')).textContent).toMatch(/Pix continua aberto/)
    expect(screen.getByRole('img', { name: 'QR Code do Pix de teste' })).toBeTruthy()
    expect(button('Aprovar').getAttribute('aria-disabled')).toBe('false')
  })
})

describe('resultado do pagamento', () => {
  const finish = async (action: string, name: string) => {
    await goToPix()
    await userEvent.click(button(action))
    const heading = await screen.findByRole('heading', { name }, { timeout: 2000 })
    expect(document.activeElement).toBe(heading)
  }

  it('aprovado: entrega o ingresso e tira os lugares da venda', async () => {
    await finish('Aprovar', 'Lugares garantidos')
    const ticket = screen.getByRole('article', { name: 'Ingresso' })
    for (const text of ['Quarteto Meia-Luz', 'C4 e G1', 'Rita Prado', 'Sala Aurora', 'não vale entrada'])
      expect(ticket.textContent).toContain(text)

    await userEvent.click(button('Escolher outros lugares'))
    expect(seat(/Fila C, lugar 4, ocupado/).disabled).toBe(true)
    expect(total()).toMatch(/R\$\s0/)
  })

  it('recusado: volta ao pedido com tudo guardado', async () => {
    await finish('Recusar', 'Pix recusado')
    await userEvent.click(button('Voltar ao pedido'))
    expect(screen.getByText('rita@exemplo.com')).toBeTruthy()
    expect(button('Gerar Pix')).toBeTruthy()
  })

  it.each([
    ['Cancelar e liberar lugares', 'Pedido cancelado'],
    ['Expirar', 'O tempo acabou'],
  ])('%s: devolve os lugares e guarda os dados', async (action, heading) => {
    await finish(action, heading)
    expect(screen.getByText(/De volta à venda: C4 e G1/)).toBeTruthy()

    await userEvent.click(button('Escolher lugares de novo'))
    expect(seat(/Fila C, lugar 4, R/).checked).toBe(false)
    await userEvent.click(seat(/Fila H, lugar 1/))
    await userEvent.click(button('Continuar'))
    expect(field('Nome').value).toBe('Rita Prado')
  })
})
