import { vi } from 'vitest'

vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))

Element.prototype.scrollIntoView = vi.fn()
