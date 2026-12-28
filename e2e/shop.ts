import { AxeBuilder } from '@axe-core/playwright'
import { expect, test as base, type Page } from '@playwright/test'

export const ports = { mock: 4183, staging: 4184 }

export const shopUrl = (mode: keyof typeof ports) => `http://localhost:${ports[mode]}`

export const test = base.extend<{ failsOnPageErrors: undefined }>({
  failsOnPageErrors: [
    async ({ page }, runTest) => {
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(error.message))
      page.on('console', (message) => {
        if (message.text().includes('Content Security Policy')) problems.push(message.text())
      })
      await runTest(undefined)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

export const title = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })

export const seat = (page: Page, row: string, number: number) =>
  page.getByRole('checkbox', { name: `Fila ${row}, lugar ${number},` })

export const goToCustomer = async (page: Page, mode: keyof typeof ports) => {
  await page.goto(shopUrl(mode))
  await seat(page, 'C', 4).check()
  await seat(page, 'G', 1).check()
  await button(page, 'Continuar').click()
  await expect(title(page, 'Seus dados')).toBeFocused()
}

export const goToReview = async (page: Page, mode: keyof typeof ports) => {
  await goToCustomer(page, mode)
  await page.getByLabel('Nome').fill('Rita Prado')
  await page.getByLabel('E-mail').fill('rita@exemplo.com')
  await page.getByLabel('Celular com DDD').clear()
  await page.getByLabel('Celular com DDD').pressSequentially('11912345678')
  await button(page, 'Revisar pedido').click()
  await expect(title(page, 'Confira o pedido')).toBeFocused()
}

export const goToPix = async (page: Page, mode: keyof typeof ports) => {
  await goToReview(page, mode)
  await button(page, 'Gerar Pix').click()
  await expect(title(page, 'Pague com Pix')).toBeFocused()
}

export const expectAccessible = async (page: Page, screen: string) =>
  test.step(screen, async () => {
    const { violations } = await new AxeBuilder({ page }).analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([])
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
