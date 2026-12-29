import { defineConfig, devices } from '@playwright/test'
import { ports } from './e2e/shop'

export default defineConfig({
  testDir: 'e2e',
  outputDir: '.e2e/results',
  fullyParallel: true,
  workers: 2,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { trace: 'retain-on-failure', serviceWorkers: 'block' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'celular', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport: { width: 1280, height: 800 } } },
    { name: 'safari', use: { ...devices['Desktop Safari'], viewport: { width: 1280, height: 800 } } },
    { name: 'iphone', use: devices['iPhone 15'] },
  ],
  webServer: Object.entries(ports).map(([mode, port]) => ({
    command: `npx vite build --logLevel warn --outDir .e2e/${mode} && npx vite preview --bypass-lock --port ${port} --outDir .e2e/${mode}`,
    port,
    env: { VITE_GATEWAY_MODE: mode, GATEWAY_TOKEN: 'token-de-teste' },
  })),
})
