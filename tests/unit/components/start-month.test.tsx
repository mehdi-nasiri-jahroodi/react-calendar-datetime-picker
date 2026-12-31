import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import { DtCalendar, DtPicker } from '../../../src'
import type { CalendarConstraintsInput, Day } from '../../../src/types'

const day = (year: number, month: number, day: number): Day => ({
  year,
  month,
  day
})
const title = () =>
  document
    .querySelector('.calendar-month-year-btn')
    ?.textContent?.replace(/\s/g, '')

describe('the month a calendar opens on', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date(2026, 4, 15, 12) })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it.each<[string, CalendarConstraintsInput, string]>([
    ['today without limits', {}, 'May2026'],
    [
      'the last day in the past',
      { maxDate: day(2008, 12, 31) },
      'December2008'
    ],
    [
      'the first day in the future',
      { minDate: day(2027, 2, 1) },
      'February2027'
    ],
    [
      'today between the limits',
      { minDate: day(2020, 1, 1), maxDate: day(2030, 1, 1) },
      'May2026'
    ],
    ['today as the last day', { maxDate: day(2026, 5, 15) }, 'May2026']
  ])('is the month of %s', (_name, constraints, expected) => {
    for (const type of ['single', 'range', 'multi', 'week'] as const) {
      const calendar = render(
        <DtCalendar type={type} constraints={constraints} />
      )
      expect(title()).toBe(expected)
      calendar.unmount()

      const picker = render(<DtPicker type={type} constraints={constraints} />)
      fireEvent.click(screen.getByRole('textbox'))
      expect(title()).toBe(expected)
      picker.unmount()
    }
  })

  it('is the month of the selected date, also with a limit in the past', () => {
    render(
      <DtCalendar
        type='range'
        initValue={{ from: day(2005, 3, 1), to: null }}
        constraints={{ maxDate: day(2008, 12, 31) }}
      />
    )
    expect(title()).toBe('March2005')
  })

  it('works in the Jalali calendar', () => {
    render(
      <DtCalendar
        calendarSystem='jalali'
        locale='en'
        constraints={{ maxDate: day(1390, 12, 29) }}
      />
    )
    expect(title()).toBe('Esfand1390')
  })

  it('focuses the limit when the picker opens', () => {
    render(<DtPicker constraints={{ maxDate: day(2008, 12, 30) }} />)
    fireEvent.click(screen.getByRole('textbox'))
    act(() => {
      vi.advanceTimersByTime(50)
    })
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      '30 December 2008'
    )
  })

  it('stays after hydration', () => {
    const element = <DtCalendar constraints={{ maxDate: day(2008, 12, 31) }} />
    const container = document.createElement('div')
    document.body.append(container)
    container.innerHTML = renderToString(element)
    const onRecoverableError = vi.fn()
    let root: Root | undefined
    act(() => {
      root = hydrateRoot(container, element, { onRecoverableError })
    })
    expect(title()).toBe('December2008')
    expect(onRecoverableError).not.toHaveBeenCalled()
    act(() => root?.unmount())
    container.remove()
  })
})
