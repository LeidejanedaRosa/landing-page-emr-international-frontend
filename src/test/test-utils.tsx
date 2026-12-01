import type { ReactElement } from 'react'

import {
  render,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
): RenderResult => render(ui, { ...options })

export * from '@testing-library/react'
export { customRender as render, userEvent }
