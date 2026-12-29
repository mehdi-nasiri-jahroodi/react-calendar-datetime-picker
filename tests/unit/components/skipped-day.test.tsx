import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'

const day = (year: number, month: number, day: number) => ({ year, month, day })

// Samoa skipped 30 December 2011, so it does not exist in local time
describe('a day that the timezone skipped', () => {
  beforeEach(() => {
    vi.stubEnv('TZ', 'Pacific/Apia')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is tested in a timezone without this day', () => {
    expect(new Date(2011, 11, 30).getDate()).toBe(31)
  })

  it.each([
    [31, 'ArrowLeft'],
    [29, 'ArrowRight'],
    [23, 'ArrowDown']
  ])('is reached from %i with %s', async (from, key) => {
    const { container } = render(<DtCalendar initValue={day(2011, 12, from)} />)
    const get = (label: string) =>
      container.querySelector<HTMLElement>(`[aria-label^="${label}"]`)!
    get(`${from} December 2011`).focus()
    fireEvent.keyDown(document.activeElement!, { key })
    await waitFor(() => expect(get('30 December 2011')).toHaveFocus())
  })

  it.each([
    [
      'gregorian',
      { from: day(2011, 12, 24), to: day(2011, 12, 30) },
      '27 December 2011',
      6
    ],
    [
      'gregorian',
      { from: day(2011, 12, 30), to: day(2012, 1, 5) },
      '31 December 2011',
      5
    ],
    [
      'jalali',
      { from: day(1390, 10, 3), to: day(1390, 10, 9) },
      '6 Dey 1390',
      6
    ]
  ] as const)(
    'can be the first or last day of a %s week: %o',
    (calendarSystem, week, label, weekStart) => {
      const onChange = vi.fn()
      const { container } = render(
        <DtCalendar
          type='week'
          locale='en'
          calendarSystem={calendarSystem}
          weekStart={weekStart}
          initValue={week}
          onChange={onChange}
        />
      )
      onChange.mockClear()
      fireEvent.click(container.querySelector(`[aria-label^="${label}"]`)!)
      expect(onChange.mock.lastCall?.[0]).toMatchObject(week)
    }
  )
})
