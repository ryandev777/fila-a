import { expect, type Page } from '@playwright/test'
import { button, expectAccessible, goToReview, seat, shopUrl, test, title } from './shop'

type Stage = { frames: number; contexts: WebGL2RenderingContext[] }

const watchStage = (page: Page) =>
  page.addInitScript(() => {
    const stage: Stage = { frames: 0, contexts: [] }
    Object.assign(window, { stage })
    const clear = WebGL2RenderingContext.prototype.clear
    WebGL2RenderingContext.prototype.clear = function (mask) {
      stage.frames++
      if (!stage.contexts.includes(this)) stage.contexts.push(this)
      clear.call(this, mask)
    }
  })

const frames = (page: Page) => page.evaluate(() => (window as unknown as { stage: Stage }).stage.frames)

const framesDuring = async (page: Page, milliseconds: number) => {
  const before = await frames(page)
  await page.waitForTimeout(milliseconds)
  return (await frames(page)) - before
}

const settle = (page: Page) =>
  expect(async () => {
    expect(await frames(page)).toBeGreaterThan(0)
    expect(await framesDuring(page, 500)).toBe(0)
  }).toPass()

const view = (page: Page) => page.getByRole('dialog')
const scene = (page: Page) => view(page).locator('canvas')
const openView = async (page: Page) => {
  await button(page, 'Ver do seu lugar').click()
  await expect(title(page, 'Vista da C4')).toBeVisible()
}
const skipPictures = (browserName: string) =>
  test.skip(browserName === 'webkit', 'No WebKit, a captura do Playwright injeta um estilo que a CSP recusa')
const picture = async (page: Page) => (await scene(page).screenshot()).toString('base64')

const removeWebGL = (page: Page) =>
  page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...rest: []) {
        return type.startsWith('webgl') ? null : getContext.call(this, type, ...rest)
      },
    })
  })

test.describe('palco em 3D', () => {
  test('abre em tela cheia e fecha pelo botão, pelo Esc e pelo Voltar', async ({ page }) => {
    await page.goto(shopUrl('mock'))
    for (const close of [
      () => button(page, 'Fechar').click(),
      () => page.keyboard.press('Escape'),
      () => page.goBack(),
    ]) {
      await openView(page)
      await expect(scene(page)).toBeVisible()
      expect(await view(page).evaluate((dialog) => dialog.contains(document.activeElement))).toBe(true)
      await close()
      await expect(view(page)).toBeHidden()
      await expect(button(page, 'Ver do seu lugar')).toBeFocused()
      await expect(title(page, 'Quarteto Meia-Luz')).toBeVisible()
      await expect.poll(() => page.evaluate(() => history.state)).toBeNull()
    }
  })

  test('com os Bastidores abertos, o Esc fecha só a vista', async ({ page, isMobile }) => {
    test.skip(isMobile, 'No celular, os Bastidores cobrem a loja')
    await page.goto(shopUrl('mock'))
    await button(page, 'Bastidores').click()
    await expect(title(page, 'Bastidores')).toBeFocused()
    await openView(page)
    await page.keyboard.press('Escape')
    await expect(view(page)).toHaveCount(0)
    await expect(title(page, 'Bastidores')).toBeVisible()
  })

  test('muda de poltrona com viagem de câmera e descansa quando nada muda', async ({ page, browserName }) => {
    skipPictures(browserName)
    await watchStage(page)
    await page.goto(shopUrl('mock'))
    await openView(page)
    await settle(page)
    const fromC4 = await picture(page)

    const before = await frames(page)
    await button(page, 'Ir para a D2, mais para trás').click()
    await expect(title(page, 'Vista da D2')).toBeVisible()
    await settle(page)
    expect((await frames(page)) - before).toBeGreaterThan(5)
    expect((await picture(page)) === fromC4).toBe(false)
    await expect(view(page)).toContainText('Fila D, a 5 metros do palco, à esquerda do centro.')
  })

  test('olha em volta arrastando, tocando e com as setas', async ({ page, browserName }) => {
    skipPictures(browserName)
    await watchStage(page)
    await page.goto(shopUrl('mock'))
    await openView(page)
    await settle(page)
    const pictures = [await picture(page)]
    const look = async (move: () => Promise<unknown>) => {
      const before = await frames(page)
      await move()
      await expect.poll(() => frames(page)).toBeGreaterThan(before)
      await settle(page)
      const now = await picture(page)
      expect(pictures.includes(now)).toBe(false)
      pictures.push(now)
    }
    const box = (await scene(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 }
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]

    await look(async () => {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + 80, y, { steps: 4 })
      await page.mouse.up()
    })
    await look(() => page.mouse.click(box.x + box.width - 20, y))
    await look(() => page.keyboard.press('ArrowUp'))
  })

  test('escolhe e solta a poltrona sem sair da vista', async ({ page }) => {
    await page.goto(shopUrl('mock'))
    await openView(page)
    await button(page, 'Escolher a C4 por R$ 90').click()
    await expect(button(page, 'Soltar a C4')).toBeVisible()
    await button(page, 'Ir para a C5, à direita').click()
    await button(page, 'Escolher a C5 por R$ 90').click()
    await button(page, 'Fechar').click()
    await expect(seat(page, 'C', 4)).toBeChecked()
    await expect(seat(page, 'C', 5)).toBeChecked()
  })

  test('os músicos se mexem só enquanto o som toca', async ({ page }) => {
    await watchStage(page)
    await page.goto(shopUrl('mock'))
    await openView(page)
    await settle(page)
    await view(page).getByRole('button', { name: 'Ouvir da C4' }).click()
    await expect.poll(() => framesDuring(page, 2000)).toBeGreaterThan(3)
    await view(page).getByRole('button', { name: 'Parar o som' }).click()
    await settle(page)
  })

  test('com menos movimento, troca de vista sem viagem', async ({ page, browserName }) => {
    skipPictures(browserName)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await watchStage(page)
    await page.goto(shopUrl('mock'))
    await openView(page)
    await settle(page)
    const fromC4 = await picture(page)
    const before = await frames(page)
    await button(page, 'Ir para a D2, mais para trás').click()
    await settle(page)
    expect((await frames(page)) - before).toBeLessThanOrEqual(4)
    expect((await picture(page)) === fromC4).toBe(false)
  })

  test('só baixa o 3D quando ele vai aparecer e libera a placa de vídeo ao sair', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Na tela larga, o 3D entra sozinho na vista ao lado do mapa')
    await watchStage(page)
    const scripts: string[] = []
    page.on('request', (request) => {
      if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname)
    })
    await page.goto(shopUrl('mock'), { waitUntil: 'networkidle' })
    expect(scripts.join()).not.toContain('Theater')
    await openView(page)
    await settle(page)
    expect(scripts.join()).toContain('Theater')
    await button(page, 'Fechar').click()
    await expect
      .poll(() =>
        page.evaluate(() =>
          (window as unknown as { stage: Stage }).stage.contexts.every((context) => context.isContextLost()),
        ),
      )
      .toBe(true)
  })

  test('o 3D que chega no meio da compra não interrompe os cliques', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.addInitScript(() => {
      const start = document.startViewTransition.bind(document)
      Object.assign(window, { transitions: 0 })
      document.startViewTransition = (update) => {
        ;(window as unknown as { transitions: number }).transitions++
        return start(update)
      }
    })
    const transitions = () => page.evaluate(() => (window as unknown as { transitions: number }).transitions)
    const delivery = Promise.withResolvers<undefined>()
    await page.route(/Theater/, async (route) => {
      await delivery.promise
      await route.continue()
    })
    await goToReview(page, 'mock')
    const before = await transitions()
    delivery.resolve(undefined)
    await expect(page.locator('canvas')).toBeVisible()
    expect(await transitions()).toBe(before)
    await button(page, 'Gerar Pix').click()
    await expect(title(page, 'Pague com Pix')).toBeFocused()
  })

  test('arrastar a vista ao lado do mapa não prende a rolagem da página', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 })
    await page.goto(shopUrl('mock'))
    const canvas = page.getByRole('figure').locator('canvas')
    await expect(canvas).toBeVisible()
    expect(await canvas.evaluate((element) => getComputedStyle(element).touchAction)).toBe('pan-y')
  })
})

test.describe('sem 3D', () => {
  for (const { reason, breakTheater } of [
    { reason: 'sem WebGL', breakTheater: removeWebGL },
    {
      reason: 'sem o arquivo do 3D',
      breakTheater: (page: Page) => page.route(/Theater/, (route) => route.abort()),
    },
  ])
    test(`${reason}, o desenho assume e tudo continua funcionando`, async ({ page }) => {
      await breakTheater(page)
      await page.goto(shopUrl('mock'))
      await openView(page)
      await expect(scene(page)).toHaveCount(0)
      await expect(view(page).locator('svg').first()).toBeVisible()
      await expect(view(page)).not.toContainText('olhar em volta')
      await expect(view(page)).toContainText('Fila C, a 4 metros do palco, bem no centro.')
      await button(page, 'Ir para a C5, à direita').click()
      await button(page, 'Escolher a C5 por R$ 90').click()
      await button(page, 'Fechar').click()
      await button(page, 'Continuar').click()
      await expect(title(page, 'Seus dados')).toBeFocused()
    })

  test('quando o navegador derruba o 3D, o desenho volta', async ({ page }) => {
    await watchStage(page)
    await page.goto(shopUrl('mock'))
    await openView(page)
    await settle(page)
    await page.evaluate(() => {
      for (const context of (window as unknown as { stage: Stage }).stage.contexts)
        context.getExtension('WEBGL_lose_context')?.loseContext()
    })
    await expect(scene(page)).toHaveCount(0)
    await expect(title(page, 'Vista da C4')).toBeVisible()
  })
})

for (const width of [320, 768, 1280]) {
  test(`vista em tela cheia acessível e sem rolagem lateral em ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto(shopUrl('mock'))
    await openView(page)
    await expect(scene(page)).toBeVisible()
    await expectAccessible(page, 'vista em tela cheia')
  })
}
