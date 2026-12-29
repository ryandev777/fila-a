import { expect, type Page, type Route } from '@playwright/test'
import { button, goToPix, goToReview, shopUrl, test, title } from './shop'

const PAYMENT_ID = 'payments_0123456789abcdef'

const acceptCreation = (route: Route) => {
  const { reference, amount } = route.request().postDataJSON() as { reference: string; amount: number }
  return route.fulfill({
    status: 201,
    json: {
      id: PAYMENT_ID,
      status: 'pending',
      environment: 'staging',
      simulated: true,
      reference,
      amount,
      pix_code: `SIMULATED_PIX_NOT_PAYABLE_${PAYMENT_ID}`,
    },
  })
}

const intercept = async (page: Page, answer: (route: Route, attempt: number) => unknown) => {
  const requests: string[] = []
  await page.route('**/gateway-api/**', async (route) => {
    requests.push(new URL(route.request().url()).pathname)
    await answer(route, requests.length)
  })
  return requests
}

const isCreation = (route: Route) => route.request().url().endsWith('/payments')

test.describe('falhas da gateway, com a rede interceptada', () => {
  test('401 explica o acesso sem mostrar o erro bruto e guarda o pedido', async ({ page }) => {
    await intercept(page, (route) => route.fulfill({ status: 401, json: { error: 'invalid_token' } }))
    await goToReview(page, 'staging')
    await button(page, 'Gerar Pix').click()

    await expect(page.getByRole('alert')).toContainText('A loja está sem acesso ao pagamento')
    await expect(page.getByText('invalid_token')).toHaveCount(0)
    await expect(page.getByText('Rita Prado')).toBeVisible()
  })

  test('429 conta o tempo do Retry-After e só então libera', async ({ page }) => {
    await page.clock.install()
    const requests = await intercept(page, (route, attempt) =>
      attempt === 1
        ? route.fulfill({ status: 429, headers: { 'Retry-After': '20' }, body: 'Too many requests' })
        : acceptCreation(route),
    )
    await goToReview(page, 'staging')
    await button(page, 'Gerar Pix').click()
    await expect(page.getByRole('alert')).toContainText('Muitos pedidos em pouco tempo')

    const waiting = page.getByRole('button', { name: /^Espere \d+ s$/ })
    await expect(waiting).toHaveAttribute('aria-disabled', 'true')
    await waiting.dispatchEvent('click')
    expect(requests).toHaveLength(1)

    await page.clock.runFor(20_000)
    await button(page, 'Tentar de novo').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
  })

  test('500 permite tentar de novo com outra referência', async ({ page }) => {
    const references: string[] = []
    await intercept(page, (route, attempt) => {
      references.push((route.request().postDataJSON() as { reference: string }).reference)
      return attempt === 1 ? route.fulfill({ status: 500, body: '' }) : acceptCreation(route)
    })
    await goToReview(page, 'staging')
    await button(page, 'Gerar Pix').click()
    await expect(page.getByRole('alert')).toContainText('O pagamento está fora do ar')
    await button(page, 'Tentar de novo').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
    expect(new Set(references).size).toBe(2)
  })

  test('15 segundos sem resposta viram resultado desconhecido, sem repetir sozinho', async ({ page }) => {
    await page.clock.install()
    const requests = await intercept(page, () => undefined)
    await goToReview(page, 'staging')
    await button(page, 'Gerar Pix').click()
    await expect(button(page, 'Gerando o Pix')).toHaveAttribute('aria-disabled', 'true')
    await expect.poll(() => requests.length).toBe(1)

    await page.clock.fastForward(15_000)
    await expect(page.getByRole('alert')).toContainText('Não dá para saber se o Pix foi criado')
    await expect(button(page, 'Gerar outro Pix')).toHaveAttribute('aria-disabled', 'false')
    await page.clock.runFor(60_000)
    expect(requests).toHaveLength(1)
  })

  test('queda de rede avisa que o resultado é desconhecido', async ({ page }) => {
    await intercept(page, (route) => route.abort())
    await goToReview(page, 'staging')
    await button(page, 'Gerar Pix').click()
    await expect(page.getByRole('alert')).toContainText('Não dá para saber se o Pix foi criado')
  })

  test('falha ao aprovar mantém o Pix aberto para nova tentativa', async ({ page }) => {
    await intercept(page, (route, attempt) => {
      if (isCreation(route)) return acceptCreation(route)
      return attempt === 2
        ? route.fulfill({ status: 503, json: { error: 'sandbox_unavailable' } })
        : route.fulfill({
            json: { id: PAYMENT_ID, status: 'approved', environment: 'staging', simulated: true },
          })
    })
    await goToPix(page, 'staging')
    await button(page, 'Aprovar').click()
    await expect(page.getByRole('alert')).toContainText('O Pix continua aberto')
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
  })

  test('10 minutos encerram o Pix sem chamar a gateway', async ({ page }) => {
    await page.clock.install()
    const requests = await intercept(page, acceptCreation)
    await goToPix(page, 'staging')
    await page.clock.fastForward('09:30')
    await expect(page.getByRole('timer', { name: 'Tempo para pagar' })).toHaveText(/^0:[0-3]\d$/)
    await page.clock.fastForward('00:31')
    await expect(title(page, 'O tempo acabou')).toBeFocused()
    expect(requests).toEqual(['/gateway-api/payments'])
  })

  test('clique duplo cria um pagamento só, sem token no navegador', async ({ page }) => {
    const headers: Record<string, string>[] = []
    const requests = await intercept(page, (route) => {
      headers.push(route.request().headers())
      return acceptCreation(route)
    })
    await goToReview(page, 'staging')
    await expect(page.getByText('Ambiente de testes')).toBeInViewport()
    await button(page, 'Gerar Pix').dblclick()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
    expect(requests).toEqual(['/gateway-api/payments'])
    expect(headers[0]).not.toHaveProperty('authorization')
  })
})

test.describe('bastidores', () => {
  test('na demonstração, provoca a falha escolhida e mostra a recuperação', async ({ page, isMobile }) => {
    await goToReview(page, 'mock')
    await button(page, 'Bastidores').click()
    await page.getByText('Queda de conexão').click()
    if (isMobile) await button(page, 'Voltar à loja').click()
    await button(page, 'Gerar Pix').click()
    await expect(page.getByRole('alert')).toContainText('Não dá para saber se o Pix foi criado')
    await button(page, 'Gerar outro Pix').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()

    if (isMobile) await button(page, 'Bastidores').click()
    const calls = page.getByRole('list', { name: 'Chamadas à gateway' }).getByRole('listitem')
    await expect(calls).toHaveText([/Criar pagamento.*criado/, /Criar pagamento.*queda de conexão/])
  })

  test('no ambiente de testes, só mostra as chamadas reais', async ({ page }) => {
    await intercept(page, acceptCreation)
    await goToPix(page, 'staging')
    await button(page, 'Bastidores').click()
    await expect(page.getByRole('radio')).toHaveCount(0)
    const calls = page.getByRole('region', { name: 'Bastidores' })
    await expect(calls.getByRole('listitem')).toHaveText([/Criar pagamento.*criado/])
    await expect(calls).not.toContainText(/Rita|exemplo|payments_/)
  })
})

test.describe('proxy e cabeçalhos', () => {
  const shopOrigin = 'http://localhost:4173'

  for (const { name, method, path, origin } of [
    { name: 'saldo', method: 'POST', path: '/gateway-api/balance', origin: shopOrigin },
    { name: 'leitura', method: 'GET', path: '/gateway-api/payments', origin: shopOrigin },
    {
      name: 'estorno',
      method: 'POST',
      path: `/gateway-api/payments/${PAYMENT_ID}/refund`,
      origin: shopOrigin,
    },
    { name: 'outro site', method: 'POST', path: '/gateway-api/payments', origin: 'http://localhost:3000' },
  ]) {
    test(`o proxy recusa ${name}`, async ({ request }) => {
      const response = await request.fetch(shopUrl('staging') + path, { method, headers: { Origin: origin } })
      expect(response.status()).toBe(404)
    })
  }

  test('o proxy recusa pedido acima de 4 KB', async ({ request }) => {
    const response = await request.post(`${shopUrl('staging')}/gateway-api/payments`, {
      headers: { Origin: shopOrigin },
      data: { description: 'x'.repeat(5000) },
    })
    expect(response.status()).toBe(404)
  })

  test('a página sai com os cabeçalhos do deploy e sem o token', async ({ page }) => {
    const scripts: Promise<string>[] = []
    page.on('response', (response) => {
      if (response.url().endsWith('.js')) scripts.push(response.text())
    })
    const response = await page.goto(shopUrl('staging'), { waitUntil: 'networkidle' })
    const headers = response?.headers() ?? {}
    expect(headers['content-security-policy']).toContain("frame-ancestors 'none'")
    expect(headers['content-security-policy']).not.toContain('unsafe')
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['cache-control']).toBe('no-cache')
    expect(scripts.length).toBeGreaterThan(0)
    expect((await Promise.all(scripts)).join()).not.toContain('token-de-teste')
  })
})
