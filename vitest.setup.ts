import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

let systemPrefersDark = false
const systemChangeListeners = new Set<(event: MediaQueryListEvent) => void>()

const mediaQueryList = {
  get matches() {
    return systemPrefersDark
  },
  media: '(prefers-color-scheme: dark)',
  onchange: null,
  addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
    if (typeof listener === 'function') systemChangeListeners.add(listener as (event: MediaQueryListEvent) => void)
  },
  removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
    if (typeof listener === 'function') systemChangeListeners.delete(listener as (event: MediaQueryListEvent) => void)
  },
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(() => true),
}

Object.defineProperty(window, 'matchMedia', {
  configurable: true,
  value: vi.fn(() => mediaQueryList),
})

export function setSystemColorScheme(prefersDark: boolean) {
  systemPrefersDark = prefersDark
  const event = { matches: prefersDark } as MediaQueryListEvent
  systemChangeListeners.forEach((listener) => listener(event))
}

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  systemPrefersDark = false
  systemChangeListeners.clear()
  vi.unstubAllGlobals()
  document.documentElement.className = ''
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-theme-preference')
  document.documentElement.style.colorScheme = ''
})
