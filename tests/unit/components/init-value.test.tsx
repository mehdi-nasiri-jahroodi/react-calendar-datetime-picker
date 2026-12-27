import { useState } from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, render, fireEvent } from '@testing-library/react'
import { DtCalendar } from '../../../src'

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const wait = (ms = 30) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

afterEach(() => {
  vi.useRealTimers()
})

describe.each([
  ['gregorian', { year: 2026, month: 12, day: 9 }],
  ['jalali', { year: 1405, month: 10, day: 9 }]
] as const)('%s', (calendarSystem, day) => {
  const cell = (d: number, month: number = day.month) =>
    query(`[id="day-${day.year}-${month}-${d}"]`)

  describe('initValue={new Date()} during render', () => {
    it('does not loop when onChange updates the state', async () => {
      const onChange = vi.fn()
      const App = () => {
        const [, setCount] = useState(0)
        return (
          <DtCalendar
            calendarSystem={calendarSystem}
            initValue={new Date()}
            onChange={() => {
              onChange()
              // A real loop would never end, so stop it here
              if (onChange.mock.calls.length < 20) setCount((n) => n + 1)
            }}
          />
        )
      }
      render(<App />)
      await wait(100)
      expect(onChange.mock.calls.length).toBeLessThanOrEqual(2)
    })

    it.each([
      ['Date', () => new Date()],
      ['timestamp', () => Date.now()]
    ])('keeps the selection when a %s gets later', (_name, now) => {
      vi.useFakeTimers({ toFake: ['Date'] })
      vi.setSystemTime(new Date(2026, 11, 30, 10, 0))
      const { rerender } = render(
        <DtCalendar calendarSystem={calendarSystem} initValue={now()} />
      )
      fireEvent.click(cell(15))
      vi.setSystemTime(new Date(2026, 11, 30, 11, 5))
      rerender(<DtCalendar calendarSystem={calendarSystem} initValue={now()} />)
      expect(cell(15)).toHaveClass('calendar-day-selected')

      vi.setSystemTime(new Date(2027, 0, 1, 11, 5))
      rerender(<DtCalendar calendarSystem={calendarSystem} initValue={now()} />)
      const date = calendarSystem === 'jalali' ? '1405-10-11' : '2027-1-1'
      expect(query(`[id="day-${date}"]`)).toHaveClass('calendar-day-selected')
    })
  })
})

describe('Jalali date strings', () => {
  const setup = (initValue: string) => {
    const onChange = vi.fn()
    const onError = vi.fn()
    render(
      <DtCalendar
        calendarSystem='jalali'
        withTime
        initValue={initValue}
        onChange={onChange}
        onError={onError}
      />
    )
    return { onChange, onError }
  }
  const farvardin15 = { year: 1403, month: 1, day: 15 }

  it.each([
    ['1403/01/15', {}],
    ['1403-1-15', {}],
    ['۱۴۰۳/۰۱/۱۵', {}],
    ['1403-01-15 14:30', { hour: 14, minute: 30 }],
    ['2024-04-03', {}],
    ['2024/04/03', {}],
    ['April 3, 2024', {}],
    [new Date(2024, 3, 3, 10, 0).toISOString(), { hour: 10, minute: 0 }],
    [String(new Date(2024, 3, 3, 10, 0)), { hour: 10, minute: 0 }]
  ])('reads %s', (value, time) => {
    const { onChange, onError } = setup(value)
    expect(onChange.mock.lastCall![0]).toMatchObject({
      ...farvardin15,
      ...time
    })
    expect(onError).not.toHaveBeenCalled()
  })

  it.each([
    '05/01/1403',
    '1403/13/01',
    '1402/12/30',
    '03/01/15',
    '1403-01-15T10:00:00Z',
    'nonsense'
  ])('reports %s as an error', (value) => {
    const { onChange, onError } = setup(value)
    expect(onChange).not.toHaveBeenCalled()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(query('.calendar-day-selected')).toBeNull()
  })

  it('reads constraints the same way', () => {
    render(
      <DtCalendar
        calendarSystem='jalali'
        initValue='1403/01/15'
        constraints={{
          minDate: '1403/01/10',
          maxDate: '2024-04-08',
          disabledDates: ['1403/01/12']
        }}
      />
    )
    const enabled = (d: number) =>
      !query(`[id="day-1403-1-${d}"]`).hasAttribute('disabled')
    expect([9, 10, 12, 20, 21].map(enabled)).toEqual([
      false,
      true,
      false,
      true,
      false
    ])
  })
})
