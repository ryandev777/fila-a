import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { applyUpdate, watchUpdates } from './appUpdate'

class FakeWorker extends EventTarget {
  postMessage = vi.fn()
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null
  waiting: FakeWorker | null = null
  update = vi.fn(() => Promise.resolve())

  startInstalling() {
    this.installing = new FakeWorker()
    this.dispatchEvent(new Event('updatefound'))
    return this.installing
  }

  finishInstalling() {
    const worker = this.installing
    this.waiting = worker
    this.installing = null
    worker?.dispatchEvent(new Event('statechange'))
  }
}

class FakeContainer extends EventTarget {
  controller: object | null = {}
  registration = new FakeRegistration()
  register = vi.fn(() => Promise.resolve(this.registration))
  getRegistration = () => Promise.resolve(this.registration)
}

let container: FakeContainer
const reload = vi.fn()
const settle = () => new Promise((resolve) => setTimeout(resolve))

const watch = async () => {
  const onReady = vi.fn()
  const stop = watchUpdates(onReady)
  await settle()
  return { onReady, stop }
}

beforeEach(() => {
  container = new FakeContainer()
  vi.stubGlobal('navigator', { serviceWorker: container })
  vi.stubGlobal('location', { reload })
})

afterEach(() => {
  vi.unstubAllGlobals()
  reload.mockClear()
})

test('avisa quando a versão nova terminou de baixar', async () => {
  const { onReady } = await watch()
  container.registration.startInstalling()
  expect(onReady).not.toHaveBeenCalled()
  container.registration.finishInstalling()
  expect(onReady).toHaveBeenCalledOnce()
})

test('avisa ao abrir se a versão nova já estava esperando', async () => {
  container.registration.waiting = new FakeWorker()
  const { onReady } = await watch()
  expect(onReady).toHaveBeenCalledOnce()
})

test('a primeira instalação não é uma atualização', async () => {
  container.controller = null
  const { onReady } = await watch()
  container.registration.startInstalling()
  container.registration.finishInstalling()
  expect(onReady).not.toHaveBeenCalled()
})

test('procura versão nova quando a pessoa volta para a aba, até parar de vigiar', async () => {
  const { stop } = await watch()
  document.dispatchEvent(new Event('visibilitychange'))
  expect(container.registration.update).toHaveBeenCalledOnce()
  stop()
  document.dispatchEvent(new Event('visibilitychange'))
  expect(container.registration.update).toHaveBeenCalledOnce()
})

test('a loja continua sem service worker', async () => {
  container.register.mockRejectedValue(new Error('bloqueado'))
  const { onReady } = await watch()
  vi.stubGlobal('navigator', {})
  expect((await watch()).onReady).not.toHaveBeenCalled()
  expect(onReady).not.toHaveBeenCalled()
})

test('atualizar troca a versão e só então recarrega', async () => {
  const waiting = new FakeWorker()
  container.registration.waiting = waiting
  await applyUpdate()
  expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
  expect(reload).not.toHaveBeenCalled()
  container.dispatchEvent(new Event('controllerchange'))
  expect(reload).toHaveBeenCalledOnce()
})

test('uma aba não recarrega quando a atualização foi pedida em outra', async () => {
  container.registration.waiting = new FakeWorker()
  await watch()
  container.dispatchEvent(new Event('controllerchange'))
  expect(reload).not.toHaveBeenCalled()
})

test('se outra aba já trocou a versão, atualizar só recarrega', async () => {
  await applyUpdate()
  expect(reload).toHaveBeenCalledOnce()
})
