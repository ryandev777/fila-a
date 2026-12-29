import { expect, type Page } from '@playwright/test'
import { button, expectAccessible, goToCustomer, goToPix, seat, shopUrl, test, title } from './shop'

const isOnTop = (page: Page, name: string) =>
  page.getByLabel(name).evaluate((field) => {
    const { left, top, bottom } = field.getBoundingClientRect()
    return [top + 4, bottom - 4].every((y) => document.elementFromPoint(left + 20, y) === field)
  })

test('com o teclado aberto, o campo em uso e o botão continuam à vista', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await goToCustomer(page, 'mock')
  await page.setViewportSize({ width: 360, height: 420 })
  for (const name of ['Nome', 'E-mail', 'Celular com DDD']) {
    await page.getByLabel(name).focus()
    await expect.poll(() => isOnTop(page, name)).toBe(true)
    await expect(button(page, 'Revisar pedido')).toBeInViewport({ ratio: 1 })
  }
  await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
    'content',
    /interactive-widget=resizes-content/,
  )
})

test.describe('áreas seguras do aparelho', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Só o Chromium simula as áreas seguras')

  const insetScreen = async (page: Page, insets: Record<'left' | 'right' | 'bottom', number>) => {
    const devtools = await page.context().newCDPSession(page)
    await devtools.send('Emulation.setSafeAreaInsetsOverride', { insets })
  }

  const expectInside = async (
    page: Page,
    names: string[],
    insets: Record<'left' | 'right' | 'bottom', number>,
  ) => {
    const screen = page.viewportSize() ?? { width: 0, height: 0 }
    for (const name of names)
      await expect
        .poll(async () => {
          const box = await button(page, name).boundingBox()
          return (
            box &&
            box.x >= insets.left &&
            box.x + box.width <= screen.width - insets.right &&
            box.y + box.height <= screen.height - insets.bottom
          )
        }, name)
        .toBe(true)
  }

  for (const { position, width, height, insets } of [
    { position: 'em pé', width: 390, height: 844, insets: { left: 0, right: 0, bottom: 34 } },
    { position: 'deitado', width: 844, height: 390, insets: { left: 59, right: 59, bottom: 21 } },
  ])
    test(`nenhum botão fica sob as bordas com o celular ${position}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto(shopUrl('mock'))
      await insetScreen(page, insets)
      await seat(page, 'C', 4).check()
      await page.mouse.move(0, 0)
      await expectInside(page, ['Bastidores', 'Continuar'], insets)
      await button(page, 'Ver do seu lugar').click()
      await expectInside(page, ['Fechar', 'Soltar a C4'], insets)
      await button(page, 'Fechar').click()
      await button(page, 'Bastidores').click()
      await expect(title(page, 'Bastidores')).toBeFocused()
      await expect
        .poll(async () => (await title(page, 'Bastidores').boundingBox())?.x)
        .toBeGreaterThanOrEqual(insets.left)
      if (width < 720)
        await expect(button(page, 'Voltar à loja')).toHaveCSS('padding-bottom', `${insets.bottom}px`)
      await page.keyboard.press('Escape')
      await expect(title(page, 'Bastidores')).toBeHidden()
      await button(page, 'Continuar').click()
      await expectInside(page, ['Revisar pedido'], insets)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(0)
    })
})

test('um erro inesperado mostra uma saída em vez de uma página em branco', async ({ page }) => {
  await goToPix(page, 'mock')
  await page.evaluate(() => {
    Array.prototype.map = () => {
      throw new Error('Falha de teste')
    }
  })
  await expect(page.getByRole('alert')).toContainText('nada foi cobrado')
  await expect(title(page, 'A loja parou')).toBeVisible()
  await page.evaluate(() => {
    const frame = document.body.appendChild(document.createElement('iframe'))
    if (frame.contentWindow)
      Array.prototype.map = (frame.contentWindow as unknown as typeof globalThis).Array.prototype.map
    frame.remove()
  })
  await expectAccessible(page, 'erro inesperado')
  await button(page, 'Recarregar a loja').click()
  await expect(seat(page, 'C', 4)).toBeEnabled()
})

test('com o celular deitado, dá para preencher os dados e seguir', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 })
  await page.goto(shopUrl('mock'))
  await seat(page, 'C', 4).check()
  await expect(button(page, 'Continuar')).toBeInViewport({ ratio: 1 })
  await button(page, 'Continuar').click()
  await expect(title(page, 'Seus dados')).toBeFocused()
  for (const name of ['Nome', 'E-mail', 'Celular com DDD']) {
    await page.getByLabel(name).focus()
    await expect.poll(() => isOnTop(page, name)).toBe(true)
  }
  await expect(button(page, 'Revisar pedido')).toBeInViewport({ ratio: 1 })
})
