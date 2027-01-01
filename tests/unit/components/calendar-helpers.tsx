/** Shared by the tests that show the real DtCalendar on December 9, 2026. */
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, vi } from 'vitest'
import { render, screen, type RenderResult } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import type { Day } from '@/types'

export type Props = Partial<ComponentProps<typeof DtCalendar>>

export const december = (day: number): Day => ({ year: 2026, month: 12, day })
export const setup = (props: Props = {}): RenderResult =>
  render(
    <DtCalendar
      {...({ initValue: december(9), ...props } as ComponentProps<
        typeof DtCalendar
      >)}
    />
  )
export const cell = (day: number, month = 12, year = 2026) =>
  document.querySelector<HTMLElement>(`[id^="day-${year}-${month}-${day}-"]`)!
export const button = (name: string) => screen.getByRole('button', { name })
export const names = (role: string) =>
  screen.getAllByRole(role).map((element) => element.getAttribute('aria-label'))
/** The id of a day without the part of its calendar, such as "day-2026-12-9" */
export const dayId = (cell: Element | null) =>
  cell?.id.split('-').slice(0, 4).join('-')
export const ids = (selector: string) =>
  Array.from(document.querySelectorAll(selector), dayId)
export const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

export const mockToday = () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 9, 12))
    // jsdom has no layout, so it can't scroll the list of years
    Element.prototype.scrollTo = () => {}
  })
  afterEach(() => {
    vi.useRealTimers()
  })
}
