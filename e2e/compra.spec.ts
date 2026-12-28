import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { button, goToCustomer, goToPix, goToReview, seat, shopUrl, test, title } from './shop'

test.describe('compra no modo de demonstração', () => {
  test('aprovado entrega o ingresso e ocupa os lugares', async ({ page }) => {
    await goToPix(page, 'mock')
    await expect(page.getByText('Demonstração: nenhum pagamento é real')).toBeInViewport()
    await button(page, 'Aprovar').click()

    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    const ticket = page.getByRole('article', { name: 'Ingresso' })
    for (const text of ['Quarteto Meia-Luz', 'C4 e G1', 'Rita Prado', /não vale entrada/])
      await expect(ticket.getByText(text)).toBeVisible()

    await button(page, 'Escolher outros lugares').click()
    await expect(title(page, 'Quarteto Meia-Luz')).toBeFocused()
    await expect(seat(page, 'C', 4)).toBeDisabled()
    await expect(seat(page, 'C', 5)).toBeEnabled()
  })

  test('recusado mantém o pedido e aceita outra tentativa', async ({ page }) => {
    await goToPix(page, 'mock')
    await button(page, 'Recusar').click()
    await expect(title(page, 'Pix recusado')).toBeFocused()

    await button(page, 'Voltar ao pedido').click()
    await expect(page.getByText('rita@exemplo.com')).toBeVisible()
    await button(page, 'Gerar Pix').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
  })

  for (const { action, result } of [
    { action: 'Cancelar e liberar lugares', result: 'Pedido cancelado' },
    { action: 'Expirar', result: 'O tempo acabou' },
  ]) {
    test(`"${result}" devolve os lugares e guarda os dados`, async ({ page }) => {
      await goToPix(page, 'mock')
      await button(page, action).click()
      await expect(title(page, result)).toBeFocused()
      await expect(page.getByText('De volta à venda: C4 e G1')).toBeVisible()

      await button(page, 'Escolher lugares de novo').click()
      await expect(seat(page, 'C', 4)).toBeEnabled()
      await expect(seat(page, 'C', 4)).not.toBeChecked()
      await seat(page, 'D', 5).check()
      await button(page, 'Continuar').click()
      await expect(page.getByLabel('Nome')).toHaveValue('Rita Prado')
    })
  }

  test('mostra o QR Code e confirma a cópia do código', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-write'])
    await goToPix(page, 'mock')
    await expect(page.getByRole('img', { name: 'QR Code do Pix de teste' })).toBeVisible()
    await button(page, 'Copiar código').click()
    await expect(button(page, 'Código copiado')).toBeVisible()
  })

  test('leva ao primeiro campo com erro e mascara o celular', async ({ page }) => {
    await goToCustomer(page, 'mock')
    await page.getByLabel('Nome').fill('Rita Prado')
    await button(page, 'Revisar pedido').click()
    await expect(page.getByLabel('E-mail')).toBeFocused()
    await expect(page.getByText('Use o e-mail completo: nome@site.com.')).toBeVisible()

    const phone = page.getByLabel('Celular com DDD')
    await phone.pressSequentially('119123')
    await expect(phone).toHaveValue('(11) 9123')
  })

  test('funciona só com o teclado', async ({ page, isMobile }) => {
    test.skip(isMobile, 'O celular não tem teclado físico')
    const tabTo = async (name: string) => {
      const target = page
        .getByRole('main')
        .or(page.getByRole('complementary'))
        .getByText(name, { exact: true })
      await expect(async () => {
        await page.keyboard.press('Tab')
        await expect(target).toBeFocused({ timeout: 50 })
      }).toPass({ intervals: [0] })
    }

    await page.goto(shopUrl('mock'))
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(seat(page, 'A', 1)).toBeFocused()
    await page.keyboard.press('Space')
    await tabTo('Continuar')
    await page.keyboard.press('Enter')
    await expect(title(page, 'Seus dados')).toBeFocused()
    await tabTo('Trocar lugares')
    for (const value of ['Rita Prado', 'rita@exemplo.com', '11912345678']) {
      await page.keyboard.press('Tab')
      await page.keyboard.type(value)
    }
    await page.keyboard.press('Enter')
    await expect(title(page, 'Confira o pedido')).toBeFocused()
    await tabTo('Gerar Pix')
    await page.keyboard.press('Enter')
    await expect(title(page, 'Pague com Pix')).toBeFocused()
    await tabTo('Aprovar')
    await page.keyboard.press('Enter')
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
  })
})

const expectAccessible = async (page: Page, screen: string) =>
  test.step(screen, async () => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })

for (const width of [320, 768, 1280]) {
  test(`telas acessíveis e sem rolagem lateral em ${width} px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 740 })
    await page.goto(shopUrl('mock'))
    await expectAccessible(page, 'mapa')
    await goToCustomer(page, 'mock')
    await button(page, 'Revisar pedido').click()
    await expectAccessible(page, 'dados com erro')
    await goToReview(page, 'mock')
    await expectAccessible(page, 'revisão')
    await button(page, 'Gerar Pix').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
    await expectAccessible(page, 'Pix')
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    await expectAccessible(page, 'ingresso')
  })
}
