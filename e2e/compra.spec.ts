import { expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import {
  button,
  expectAccessible,
  goToCustomer,
  goToPix,
  goToReview,
  seat,
  shopUrl,
  test,
  title,
} from './shop'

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

  test('mostra o QR Code e confirma a cópia do código', async ({ page, context, browserName }) => {
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-write'])
    await goToPix(page, 'mock')
    await expect(page.getByRole('img', { name: 'QR Code do Pix de teste' })).toBeVisible()
    await button(page, 'Copiar código').click()
    await expect(button(page, 'Código copiado')).toBeVisible()
  })

  test('um toque repetido em "Revisar pedido" durante a troca de tela não envia o formulário', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const start = document.startViewTransition.bind(document)
      document.startViewTransition = (transition) => {
        const { update, types } = transition as StartViewTransitionOptions
        return start({
          types,
          update: async () => {
            document.querySelector('form')?.requestSubmit()
            await update?.()
          },
        })
      }
    })
    await goToReview(page, 'mock')
    await page.waitForTimeout(500)
    await expect(title(page, 'Confira o pedido')).toBeVisible()
    expect(new URL(page.url()).search).toBe('')
  })

  for (const { name, reducedMotion } of [
    { name: 'com animação', reducedMotion: 'no-preference' },
    { name: 'com menos movimento', reducedMotion: 'reduce' },
  ] as const)
    test(`dois toques em "Revisar pedido" não geram o Pix sem conferir (${name})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion })
      await goToCustomer(page, 'mock')
      await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0)
      const box = (await button(page, 'Revisar pedido').boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }
      const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
      await page.mouse.click(x, y)
      await page.waitForTimeout(150)
      await page.mouse.click(x, y)
      await page.waitForTimeout(1500)
      await expect(title(page, 'Confira o pedido')).toBeVisible()
      await button(page, 'Gerar Pix').click()
      await expect(title(page, 'Pague com Pix')).toBeFocused()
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

  test('o Voltar do navegador anda uma etapa por vez e não perde o pedido', async ({ page }) => {
    await goToReview(page, 'mock')
    await page.goBack()
    await expect(title(page, 'Seus dados')).toBeFocused()
    await expect(page.getByLabel('E-mail')).toHaveValue('rita@exemplo.com')
    await page.goBack()
    await expect(title(page, 'Quarteto Meia-Luz')).toBeFocused()
    await expect(seat(page, 'C', 4)).toBeChecked()

    await button(page, 'Continuar').click()
    await expect(title(page, 'Seus dados')).toBeFocused()
    await button(page, 'Ingressos de Rita').click()
    await expect(title(page, 'Meus ingressos')).toBeFocused()
    await page.goBack()
    await expect(title(page, 'Seus dados')).toBeFocused()

    await button(page, 'Bastidores').click()
    await expect(title(page, 'Bastidores')).toBeVisible()
    await page.goBack()
    await expect(title(page, 'Bastidores')).toBeHidden()
    await expect(title(page, 'Seus dados')).toBeVisible()
    await button(page, 'Trocar lugares').click()
    await expect(title(page, 'Quarteto Meia-Luz')).toBeFocused()
    await expect.poll(() => page.evaluate(() => history.state)).toBeNull()
  })

  test('o Voltar não abandona um Pix aberto e, depois do resultado, leva ao mapa', async ({ page }) => {
    await goToPix(page, 'mock')
    for (let press = 1; press <= 2; press++) {
      await page.goBack()
      await expect(page.getByRole('alert')).toHaveText(/O Pix continua aberto/)
      await expect(title(page, 'Pague com Pix')).toBeVisible()
    }
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    await page.goBack()
    await expect(title(page, 'Quarteto Meia-Luz')).toBeFocused()
    await expect(seat(page, 'C', 4)).toBeDisabled()
    await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(0)
    await expect.poll(() => page.evaluate(() => history.state)).toBeNull()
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
    await expect(async () => {
      await page.keyboard.press('Tab')
      await expect(seat(page, 'A', 1)).toBeFocused({ timeout: 50 })
    }).toPass({ intervals: [0] })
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
  test('a compra aprovada entra no histórico e baixa em PDF', async ({ page }) => {
    await goToPix(page, 'mock')
    await button(page, 'Aprovar').click()
    await expect(title(page, 'Lugares garantidos')).toBeFocused()
    await button(page, 'Ingressos de Rita').click()

    const tickets = page.getByRole('article', { name: 'Ingresso' })
    await expect(tickets).toHaveText([/C4 e G1/, /D3 e D4/])
    const waiting = page.waitForEvent('download')
    await tickets.first().getByRole('button', { name: 'Baixar PDF' }).click()
    const download = await waiting
    expect(download.suggestedFilename()).toMatch(/^ingresso-[0-9A-F]{8}\.pdf$/)
    const pdf = await readFile(await download.path(), 'latin1')
    expect(pdf).toMatch(/^%PDF-/)
    expect(pdf).toContain('/Filter /DCTDecode')
    expect(pdf).toContain('(Rua do Bandolim, 78, Vila Serenata) Tj')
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
