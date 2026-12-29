import { expect } from '@playwright/test'
import { button, expectAccessible, goToPix, seat, shopUrl, test, title } from './shop'

test('o convite do ingresso abre o mapa com o lugar ao lado escolhido', async ({ page }) => {
  await page.addInitScript(() => {
    const share = (data: ShareData) => {
      Object.assign(window, { sharedUrl: data.url })
      return Promise.resolve()
    }
    Object.defineProperty(navigator, 'share', { value: share })
  })
  await goToPix(page, 'mock')
  await button(page, 'Aprovar').click()
  await expect(title(page, 'Lugares garantidos')).toBeFocused()
  await button(page, 'Chamar alguém para a C3').click()
  const url = await page.evaluate(() => (window as unknown as { sharedUrl: string }).sharedUrl)
  expect(url).toBe(`${shopUrl('mock')}/?lugar=C3&com=C4-G1`)

  await page.goto(url)
  await expect(page.getByRole('region', { name: 'Convite' })).toContainText('C4 e G1')
  await expect(seat(page, 'C', 3)).toBeChecked()
  await expect(seat(page, 'C', 4)).toBeDisabled()
  await button(page, 'Continuar').click()
  await expect(title(page, 'Seus dados')).toBeFocused()
  await expect(page.getByLabel('Nome')).toHaveValue('')
})

for (const { width, height } of [
  { width: 320, height: 568 },
  { width: 360, height: 740 },
]) {
  test(`o convite mostra a poltrona acesa sem rolar em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(`${shopUrl('mock')}/?lugar=C5&com=C4`)
    await expect(page.getByRole('region', { name: 'Convite' })).toBeVisible()
    for (const number of [4, 5])
      expect(
        await seat(page, 'C', number).evaluate((input) => {
          const { left, bottom, width } = input.getBoundingClientRect()
          return input.closest('label')?.contains(document.elementFromPoint(left + width / 2, bottom - 4))
        }),
      ).toBe(true)
  })
}

test('o link compartilhado leva título, descrição e imagem', async ({ page }) => {
  await page.goto(shopUrl('mock'))
  const meta = (property: string) => page.locator(`meta[property="og:${property}"]`).getAttribute('content')
  expect(await meta('title')).toContain('Quarteto Meia-Luz')
  expect(await meta('description')).toContain('Sala Aurora')
  const image = new URL((await meta('image')) ?? '')
  expect(image.origin).toBe('https://fila-a.pages.dev')
  const response = await page.request.get(`${shopUrl('mock')}${image.pathname}`)
  expect(response.headers()['content-type']).toBe('image/jpeg')
  expect((await response.body()).byteLength).toBeLessThan(300_000)
})

for (const width of [320, 768, 1280]) {
  test(`mapa com convite acessível e sem rolagem lateral em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto(`${shopUrl('mock')}/?lugar=C5&com=C4`)
    await expect(page.getByRole('region', { name: 'Convite' })).toBeVisible()
    await expectAccessible(page, 'mapa com convite')
  })
}
