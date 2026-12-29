import { cpSync, rmSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'
import { preview } from 'vite'
import { button, expectAccessible, seat, test as base, title } from './shop'

process.env.VITE_GATEWAY_MODE = 'mock'

type Build = 'mock' | 'staging'
type Site = { url: string; publish: (build: Build) => void; shutDown: () => Promise<void> }

const test = base.extend<{ site: Site }>({
  site: async ({ context }, runTest, { testId }) => {
    const folder = `.e2e/pwa-${testId}`
    const publish = (build: Build) => {
      rmSync(folder, { recursive: true, force: true })
      cpSync(`.e2e/${build}`, folder, { recursive: true })
    }
    publish('mock')
    const server = await preview({
      build: { outDir: folder },
      preview: { port: 0, strictPort: false },
      logLevel: 'silent',
    })
    const shutDown = async () => {
      await server.close()
      await context.setOffline(true)
    }
    await runTest({ url: server.resolvedUrls?.local[0] ?? '', publish, shutDown })
    await server.close()
    rmSync(folder, { recursive: true, force: true })
  },
})

test.use({ serviceWorkers: 'allow' })

const environment = (page: Page) => page.getByRole('complementary', { name: 'Ambiente' })
const isMock = (page: Page) => expect(environment(page)).toContainText('Demonstração: sem cobrança')
const isStaging = (page: Page) =>
  expect(environment(page)).toContainText('Ambiente de testes', { timeout: 15_000 })

const visit = async (page: Page, { url }: Site) => {
  await page.goto(url)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
}

const buy = async (page: Page) => {
  await seat(page, 'C', 4).check()
  await button(page, 'Continuar').click()
  await button(page, 'Revisar pedido').click()
  await button(page, 'Gerar Pix').click()
}

const returnToTab = (page: Page) => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

test('o navegador aceita instalar a loja', async ({ page, site, browserName }) => {
  test.skip(browserName !== 'chromium', 'Só o Chromium informa se a loja pode ser instalada')
  await visit(page, site)
  const devtools = await page.context().newCDPSession(page)
  const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors')
  expect(installabilityErrors).toEqual([])

  const manifest = JSON.parse((await devtools.send('Page.getAppManifest')).data ?? '')
  expect(manifest).toMatchObject({ lang: 'pt-BR', display: 'standalone', short_name: 'Fila A' })
  const sizes = await page.evaluate(
    (icons) =>
      Promise.all(
        icons.map(async ({ src }) => {
          const image = new Image()
          image.src = src
          await image.decode()
          return `${image.naturalWidth}x${image.naturalHeight}`
        }),
      ),
    manifest.icons as { src: string }[],
  )
  expect(sizes).toEqual(manifest.icons.map((icon: { sizes: string }) => icon.sizes))
})

test('sem internet, a loja abre, avisa e vende na demonstração', async ({ page, site }) => {
  await visit(page, site)
  await site.shutDown()
  await page.goto(`${site.url}?lugar=C5&com=C4`)
  await expect(title(page, 'Quarteto Meia-Luz')).toBeVisible()
  await expect(environment(page)).toContainText('Sem internet, a loja continua')
  await expectAccessible(page, 'mapa sem internet')
  await button(page, 'Entendi').click()
  await expect(environment(page)).not.toContainText('Sem internet')

  await page.goto(site.url)
  await button(page, 'Entendi').click()
  await buy(page)
  await button(page, 'Aprovar').click()
  await expect(title(page, 'Lugares garantidos')).toBeVisible()
})

test('no ambiente de testes, sem internet, o Pix não vira simulação', async ({ page, site }) => {
  site.publish('staging')
  await visit(page, site)
  await site.shutDown()
  await page.reload()
  await isStaging(page)
  await expect(environment(page)).toContainText('mas não gerar o Pix')
  await button(page, 'Entendi').click()
  await buy(page)
  await expect(page.getByRole('alert')).toContainText('A conexão caiu')
  await isStaging(page)
})

test('a versão nova espera a pessoa pedir e não derruba um Pix aberto em outra aba', async ({
  page,
  context,
  site,
}) => {
  await visit(page, site)
  const paying = await context.newPage()
  await visit(paying, site)
  await buy(paying)
  await expect(title(paying, 'Pague com Pix')).toBeVisible()

  site.publish('staging')
  await returnToTab(paying)
  await expect(button(page, 'Atualizar')).toBeVisible()
  await expectAccessible(page, 'aviso de versão nova')
  await isMock(page)

  await seat(page, 'C', 4).check()
  await button(page, 'Continuar').click()
  await expect(title(page, 'Seus dados')).toBeVisible()
  await expect(button(page, 'Atualizar')).toHaveCount(0)
  await button(page, 'Trocar lugares').click()

  await button(page, 'Atualizar').click()
  await isStaging(page)
  await expect(button(page, 'Atualizar')).toHaveCount(0)

  await expect(title(paying, 'Pague com Pix')).toBeVisible()
  await expect(button(paying, 'Atualizar')).toHaveCount(0)
  await button(paying, 'Aprovar').click()
  await expect(title(paying, 'Lugares garantidos')).toBeVisible()
})

test('quem dispensa o aviso volta a vê-lo e recebe a versão nova depois de fechar a loja', async ({
  page,
  context,
  site,
}) => {
  await visit(page, site)
  site.publish('staging')
  await page.reload()
  await button(page, 'Agora não').click()
  await expect(button(page, 'Atualizar')).toHaveCount(0)
  await page.reload()
  await expect(button(page, 'Atualizar')).toBeVisible()
  await isMock(page)
  await page.close()

  await expect(async () => {
    const later = await context.newPage()
    await later.goto(site.url)
    await expect(environment(later)).toContainText('Ambiente de testes', { timeout: 500 })
  }).toPass()
})

test('guarda só arquivos da própria loja, nunca o pagamento', async ({ page, site }) => {
  site.publish('staging')
  await visit(page, site)
  await buy(page)
  await expect(page.getByRole('alert')).toBeVisible()
  const stored = await page.evaluate(async () => {
    const names = await caches.keys()
    const requests = await Promise.all(names.map(async (name) => (await caches.open(name)).keys()))
    return requests.flat().map(({ url }) => url)
  })
  expect(stored.length).toBeGreaterThan(5)
  for (const url of stored) {
    expect(new URL(url).origin).toBe(new URL(site.url).origin)
    expect(new URL(url).pathname).toMatch(
      /^\/(index\.html|favicon\.svg|manifest\.webmanifest|(assets|fonts|icons)\/.+)$/,
    )
  }
})

test('para quem já visitou, endereço errado também responde 404', async ({ page, site }) => {
  await visit(page, site)
  const response = await page.goto(`${site.url}nao-existe`)
  expect(response?.status()).toBe(404)
})

test('o 3D já aberto uma vez continua disponível sem internet', async ({ page, site }) => {
  await visit(page, site)
  const canvas = page.getByRole('dialog').locator('canvas')
  await button(page, 'Ver do seu lugar').click()
  await expect(canvas).toBeVisible()
  await site.shutDown()
  await page.reload()
  await button(page, 'Entendi').click()
  await button(page, 'Ver do seu lugar').click()
  await expect(canvas).toBeVisible()
})

test('o convite para instalar só aparece quando o navegador oferece', async ({ page, site }) => {
  await page.goto(site.url)
  const invite = page.getByRole('region', { name: 'Instalar a loja' })
  const offer = () =>
    page.evaluate(() => {
      const event = new Event('beforeinstallprompt', { cancelable: true })
      window.dispatchEvent(Object.assign(event, { prompt: () => (document.title = 'Instalando') }))
    })
  await expect(title(page, 'Quarteto Meia-Luz')).toBeVisible()
  await expect(invite).toHaveCount(0)

  await offer()
  await expectAccessible(page, 'convite para instalar')
  await invite.getByRole('button', { name: 'Agora não' }).click()
  await expect(invite).toHaveCount(0)

  await offer()
  await invite.getByRole('button', { name: 'Instalar' }).click()
  await expect(invite).toHaveCount(0)
  await expect(page).toHaveTitle('Instalando')
})
