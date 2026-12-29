import { expect, type Page } from '@playwright/test'
import { button, expectAccessible, seat, shopUrl, test, title } from './shop'

const people = (page: Page, count: number) =>
  page.getByRole('radio', { name: `${count} lugares`, exact: true })

test.describe('ouvir do seu lugar', () => {
  test('toca de verdade, muda com a poltrona e para ao seguir', async ({ page, isMobile }) => {
    await page.addInitScript(() => {
      const contexts: AudioContext[] = []
      const gains: number[] = []
      const setTarget = AudioParam.prototype.setTargetAtTime
      AudioParam.prototype.setTargetAtTime = function (value, ...rest) {
        gains.push(value)
        return setTarget.call(this, value, ...rest)
      }
      const Original = window.AudioContext
      window.AudioContext = class extends Original {
        constructor() {
          super()
          contexts.push(this)
        }
      }
      Object.assign(window, { heard: () => ({ states: contexts.map(({ state }) => state), gains }) })
    })
    const heard = () =>
      page.evaluate(() =>
        (window as unknown as { heard: () => { states: string[]; gains: number[] } }).heard(),
      )

    await page.goto(shopUrl('mock'))
    expect((await heard()).states).toEqual([])
    await button(page, 'Ouvir da C4').click()
    await expect(button(page, 'Parar o som')).toBeVisible()
    await expect.poll(async () => (await heard()).states).toEqual(['running'])
    await expect.poll(async () => (await heard()).gains).toEqual([1])

    if (isMobile) await seat(page, 'H', 3).tap()
    else await seat(page, 'H', 3).hover()
    await expect.poll(async () => (await heard()).gains.length).toBeGreaterThan(12)

    await seat(page, 'H', 1).check()
    await button(page, 'Continuar').click()
    await expect(title(page, 'Seus dados')).toBeFocused()
    await expect.poll(async () => (await heard()).states).toEqual(['closed'])
  })
})

test.describe('lugares juntos', () => {
  test('acende o melhor grupo, respeita o valor e segue para a compra', async ({ page }) => {
    await page.goto(shopUrl('mock'))
    await people(page, 3).check()
    for (const number of [2, 3, 4]) await expect(seat(page, 'B', number)).toBeChecked()

    await page.getByRole('slider', { name: 'Gastar até' }).press('ArrowLeft')
    await page.getByRole('slider', { name: 'Gastar até' }).press('ArrowLeft')
    for (const number of [2, 3, 4]) await expect(seat(page, 'E', number)).toBeChecked()
    await expect(seat(page, 'B', 3)).not.toBeChecked()

    await button(page, 'Ver outra opção').click()
    await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(3)
    await button(page, 'Continuar').click()
    await expect(title(page, 'Seus dados')).toBeFocused()
  })

  test('com o teclado, pula o mapa e chega em Continuar', async ({ page }) => {
    await page.goto(shopUrl('mock'))
    await people(page, 3).press('Space')
    await page.getByRole('slider', { name: 'Gastar até' }).press('Tab')
    await expect(page.getByRole('link', { name: 'Pular o mapa' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('complementary', { name: 'Resumo do pedido' })).toBeFocused()
    for (const name of ['Ver do seu lugar', 'Continuar']) {
      await page.keyboard.press('Tab')
      await expect(button(page, name)).toBeFocused()
    }
  })
})

for (const width of [320, 768, 1280]) {
  test(`som e busca acessíveis e sem rolagem lateral em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto(shopUrl('mock'))
    await people(page, 3).check()
    await button(page, 'Ouvir da B3').click()
    await expect(button(page, 'Parar o som')).toBeVisible()
    await expectAccessible(page, 'mapa com som e lugares juntos')
  })
}
