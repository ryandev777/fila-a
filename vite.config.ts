import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const DEV_PORT = 5173
const PREVIEW_PORT = 4173

const MAX_REQUEST_BYTES = 4096
const LAZY_THEATER_KILOBYTES = 950

const allowedRoute =
  /^\/gateway-api\/payments(\/payments_[A-Za-z0-9]{1,64}\/(approve|decline|cancel|expire))?$/

const readDeployHeaders = () => {
  const [allPages = ''] = readFileSync('public/_headers', 'utf8').split('/assets/*')
  return Object.fromEntries(
    [...allPages.matchAll(/^ {2}([\w-]+): (.+?)\r?$/gm)].map(([, name, value]) => [name, value]),
  )
}

const createGatewayProxy = (token: string, port: number): Record<string, ProxyOptions> => ({
  '/gateway-api': {
    target: 'https://www.juntosefaz.com.br',
    changeOrigin: true,
    headers: { Authorization: `Bearer ${token}` },
    rewrite: (path) => path.replace(/^\/gateway-api/, '/gateway/api/v1'),
    bypass: ({ method, url = '', headers }) => {
      const isAllowed =
        method === 'POST' &&
        allowedRoute.test(url) &&
        headers.origin === `http://localhost:${port}` &&
        Number(headers['content-length']) <= MAX_REQUEST_BYTES
      return isAllowed ? undefined : false
    },
  },
})

const pwa = VitePWA({
  injectRegister: false,
  manifest: {
    id: '/',
    name: 'Fila A: ingressos para o Quarteto Meia-Luz',
    short_name: 'Fila A',
    description: 'Escolha a poltrona no mapa e veja o palco de lá antes de pagar com Pix de teste.',
    lang: 'pt-BR',
    display: 'standalone',
    background_color: '#17414f',
    theme_color: '#0c2630',
    categories: ['entertainment', 'music'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  },
  workbox: {
    clientsClaim: true,
    inlineWorkboxRuntime: true,
    globPatterns: ['**/*.{html,js,css,woff2,svg,png}'],
    globIgnores: ['**/Theater-*', '404.html'],
    navigateFallbackAllowlist: [/^\/(\?|$)/],
    runtimeCaching: [
      {
        urlPattern: /\/assets\/Theater-[\w-]+\.js$/,
        handler: 'CacheFirst',
        options: { cacheName: 'palco-em-3d', expiration: { maxEntries: 1 } },
      },
    ],
  },
})

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gatewayMode = env.VITE_GATEWAY_MODE || 'mock'
  const token = env.GATEWAY_TOKEN

  if (gatewayMode !== 'mock' && gatewayMode !== 'staging') {
    throw new Error(`VITE_GATEWAY_MODE="${gatewayMode}" não existe. Use mock ou staging no .env.local.`)
  }

  const usesProxy = command === 'serve' && gatewayMode === 'staging'
  if (usesProxy && !token) {
    throw new Error(
      'O modo staging precisa do token da gateway. Preencha GATEWAY_TOKEN no .env.local ou use VITE_GATEWAY_MODE=mock.',
    )
  }

  const proxyFor = (port: number) => (usesProxy && token ? createGatewayProxy(token, port) : undefined)

  return {
    appType: 'mpa',
    plugins: [react(), tailwindcss(), pwa],
    build: {
      chunkSizeWarningLimit: LAZY_THEATER_KILOBYTES,
      rolldownOptions: { input: ['index.html', '404.html'] },
    },
    server: { port: DEV_PORT, strictPort: true, proxy: proxyFor(DEV_PORT) },
    preview: {
      port: PREVIEW_PORT,
      strictPort: true,
      proxy: proxyFor(PREVIEW_PORT),
      headers: readDeployHeaders(),
    },
  }
})
