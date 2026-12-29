import { expect } from '@playwright/test'
import { expectAccessible, shopUrl, test, title } from './shop'

for (const path of ['/nao-existe', '/assets/index-antigo.js']) {
  test(`${path} responde 404`, async ({ request }) => {
    expect((await request.get(shopUrl('mock') + path)).status()).toBe(404)
  })
}

test('a página de endereço errado leva à loja', async ({ page }) => {
  await page.goto(`${shopUrl('mock')}/404.html`)
  await expect(title(page, 'Este lugar não existe')).toBeVisible()
  await expectAccessible(page, 'endereço errado')
  await page.getByRole('link', { name: 'Ver os lugares do show' }).click()
  await expect(title(page, 'Quarteto Meia-Luz')).toBeVisible()
})

test('o robots.txt libera a loja para os buscadores', async ({ request }) => {
  const response = await request.get(`${shopUrl('mock')}/robots.txt`)
  expect(response.headers()['content-type']).toContain('text/plain')
  expect(await response.text()).toContain('Allow: /')
})
