import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterEach, beforeAll, vi } from 'vitest'

// waitFor/findBy desistem em 1 s por padrão, perto do tempo do primeiro teste de um arquivo (que
// paga o aquecimento). Com a CPU disputada, falham sem defeito nenhum. O limite só diz quando
// desistir: o waitFor termina assim que a condição vale. Ver docs/DECISIONS.md.
configure({ asyncUtilTimeout: 3000 })

afterEach(() => {
  cleanup()
})

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  const g = globalThis as any

  // `function` (not an arrow) so the class can be instantiated with `new`.
  g.IntersectionObserver = vi.fn().mockImplementation(function () {
    return {
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
      takeRecords: vi.fn().mockReturnValue([]),
    }
  })

  g.ResizeObserver = vi.fn().mockImplementation(function () {
    return {
      observe: vi.fn(),
      unobserve: vi.fn(),
      disconnect: vi.fn(),
    }
  })

  g.scrollTo = vi.fn()
})
