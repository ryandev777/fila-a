import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type ProxyOptions } from 'vite'

const DEV_PORT = 5173
const PREVIEW_PORT = 4173

const MAX_REQUEST_BYTES = 4096
const LAZY_THEATER_KILOBYTES = 950

const allowedRoute =
  /^\/gateway-api\/payments(\/payments_[A-Za-z0-9]{1,64}\/(approve|decline|cancel|expire))?$/

const readDeployHeaders = () =>
  Object.fromEntries(
    [...readFileSync('public/_headers', 'utf8').matchAll(/^ {2}([\w-]+): (.+?)\r?$/gm)].map(
      ([, name, value]) => [name, value],
    ),
  )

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
    plugins: [react(), tailwindcss()],
    build: { chunkSizeWarningLimit: LAZY_THEATER_KILOBYTES },
    server: { port: DEV_PORT, strictPort: true, proxy: proxyFor(DEV_PORT) },
    preview: {
      port: PREVIEW_PORT,
      strictPort: true,
      proxy: proxyFor(PREVIEW_PORT),
      headers: readDeployHeaders(),
    },
  }
})
