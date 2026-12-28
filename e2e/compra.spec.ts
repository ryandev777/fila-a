import { AxeBuilder } from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { button, goToCustomer, goToPix, goToReview, seat, shopUrl, test, title } from './shop'

test.describe('compra no modo de demonstração', () => {
  test('aprovado entrega o ingresso e ocupa os lugares', async ({ page }) => {
    await goToPix(page, 'mock')
    await expect(page.getByText('Demonstração: sem cobrança')).toBeInViewport()
    await button(page, 'Aprovar').click()

    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    const ticket = page.getByRole('article', { name: 'Ingresso' })
    for (const text of ['Quarteto Meia-Luz', 'C4 e G1', 'Rita Prado', /não vale entrada/])
      await expect(ticket.getByText(text)).toBeVisible()
    await expect(ticket.getByRole('img', { name: 'QR Code do ingresso' })).toBeVisible()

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
    await page.getByLabel('E-mail').clear()
    await button(page, 'Revisar pedido').click()
    await expect(page.getByLabel('E-mail')).toBeFocused()
    await expect(page.getByText('Use o e-mail completo: nome@site.com.')).toBeVisible()

    const phone = page.getByLabel('Celular com DDD')
    await phone.clear()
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
    for (let stops = 0; stops < 4; stops++) await page.keyboard.press('Tab')
    await expect(seat(page, 'A', 1)).toBeFocused()
    await page.keyboard.press('Space')
    await tabTo('Continuar')
    await page.keyboard.press('Enter')
    await expect(title(page, 'Seus dados')).toBeFocused()
    await tabTo('Trocar lugares')
    for (const value of ['Rita Prado', 'rita@exemplo.com', '11912345678']) {
      await page.keyboard.press('Tab')
      await page.keyboard.press('ControlOrMeta+A')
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

test.describe('ingressos e pessoas de exemplo', () => {
  test('a compra aprovada entra no histórico e baixa como imagem', async ({ page }) => {
    await goToPix(page, 'mock')
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    await button(page, 'Ingressos de Rita').click()

    const tickets = page.getByRole('article', { name: 'Ingresso' })
    await expect(tickets).toHaveText([/C4 e G1/, /D3 e D4/])
    const waiting = page.waitForEvent('download')
    await tickets.first().getByRole('button', { name: 'Baixar ingresso' }).click()
    const download = await waiting
    expect(download.suggestedFilename()).toMatch(/^ingresso-[0-9A-F]{8}\.png$/)
    const image = await readFile(await download.path())
    expect(image.subarray(1, 4).toString()).toBe('PNG')
    expect(image.readUInt32BE(16)).toBe(1200)
  })

  test('trocar de pessoa troca os lugares, os dados e o histórico', async ({ page }) => {
    await page.goto(shopUrl('mock'))
    await expect(page.getByRole('checkbox', { name: 'Fila D, lugar 3, já é seu' })).toBeDisabled()
    await button(page, 'Ingressos de Rita').click()
    await page.getByRole('radio', { name: 'Lia Fontes' }).check()
    await expect(page.getByText(/Nenhum ingresso para este show/)).toBeVisible()
    await expect(page.getByRole('list', { name: 'Shows que já passaram' })).toContainText('Trio Sereno')

    await button(page, 'Voltar à compra').click()
    await expect(page.getByRole('checkbox', { name: 'Fila D, lugar 3, ocupado' })).toBeDisabled()
    await seat(page, 'H', 1).check()
    await button(page, 'Continuar').click()
    await expect(page.getByLabel('Nome')).toHaveValue('Lia Fontes')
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
    await page.getByLabel('Nome').fill('r'.repeat(80))
    await page.getByLabel('E-mail').clear()
    await expect(page.getByText('80 de 80')).toBeVisible()
    await button(page, 'Revisar pedido').click()
    await expectAccessible(page, 'dados com erro')
    await button(page, 'Bastidores').click()
    await expectAccessible(page, 'bastidores')
    await goToReview(page, 'mock')
    await expectAccessible(page, 'revisão')
    await button(page, 'Gerar Pix').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
    await expectAccessible(page, 'Pix')
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    await expectAccessible(page, 'ingresso')
    await button(page, 'Ingressos de Rita').click()
    await expect(title(page, 'Meus ingressos')).toBeFocused()
    await expectAccessible(page, 'meus ingressos')
  })
}
