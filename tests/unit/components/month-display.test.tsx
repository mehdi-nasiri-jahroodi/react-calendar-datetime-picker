import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { act, render, fireEvent } from '@testing-library/react'
import { DtCalendar } from '../../../src'
import type { Day, Range } from '../../../src'

const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
const cell = (id: string) =>
  document.querySelector<HTMLElement>(`[id="day-${id}"]`)!
const press = async (key: string, init = {}) => {
  fireEvent.keyDown(document.activeElement!, { key, ...init })
  // The month changes first, then the focus moves
  await wait()
  await wait()
}
const focused = () => document.activeElement?.id.replace('day-', '')
const text = (selector: string) =>
  Array.from(document.querySelectorAll(selector), (node) => node.textContent)

describe('week that starts in the previous month', () => {
  it.each([
    ['gregorian', { year: 2027, month: 1, day: 20 }, '2027-1-1', 'January'],
    // 1405/11/01 is a Wednesday
    ['jalali', { year: 1405, month: 11, day: 20 }, '1405-11-1', 'Bahman']
  ] as const)(
    '%s stays on the month',
    async (calendarSystem, day, id, name) => {
      const onChange = vi.fn()
      render(
        <DtCalendar
          calendarSystem={calendarSystem}
          locale='en'
          type='week'
          initValue={day}
          onChange={onChange}
        />
      )
      fireEvent.click(cell(id))
      expect(onChange.mock.lastCall![0].from.month).not.toBe(day.month)
      expect(text('.calendar-month-btn')).toEqual([name])

      // The keyboard continues from the visible end of the week
      cell(id).focus()
      await press('ArrowDown')
      expect(Number(focused()!.split('-')[2])).toBeLessThan(12)
    }
  )
})

describe('week passed back by the app', () => {
  const plain = ({ year, month, day }: Day) => ({ year, month, day })

  it.each([
    ['the same value', (week: Range) => week],
    [
      'days without a time',
      ({ from, to }: Range) => ({ from: plain(from), to: plain(to!) })
    ]
  ])('stays on the month with %s', (_name, change) => {
    const App = () => {
      const [week, setWeek] = useState<Range>({
        from: { year: 2027, month: 1, day: 17 },
        to: { year: 2027, month: 1, day: 23 }
      })
      return (
        <DtCalendar
          type='week'
          initValue={week}
          onChange={(value) => setWeek(change(value!))}
        />
      )
    }
    render(<App />)
    fireEvent.click(cell('2027-1-1'))
    expect(text('.calendar-month-btn')).toEqual(['January'])
    expect(cell('2027-1-1')).toHaveClass('calendar-day-in-range')
  })

  it('still goes to a week in another month', () => {
    const week = (month: number) => ({
      from: { year: 2027, month, day: 7 },
      to: { year: 2027, month, day: 13 }
    })
    const { rerender } = render(<DtCalendar type='week' initValue={week(1)} />)
    rerender(<DtCalendar type='week' initValue={week(3)} />)
    expect(text('.calendar-month-btn')).toEqual(['March'])
  })
})

describe('two months', () => {
  const setup = () =>
    render(
      <DtCalendar
        numberOfMonths={2}
        initValue={{ year: 2026, month: 11, day: 9 }}
      />
    )
  const titles = () => text('.calendar-month-title')

  it('supports the keyboard in the second month', async () => {
    setup()
    fireEvent.click(cell('2026-12-15'))
    cell('2026-12-15').focus()
    await press('ArrowRight')
    expect(focused()).toBe('2026-12-16')
    await press('Home')
    expect(focused()).toBe('2026-12-1')
    expect(titles()).toEqual(['November 2026', 'December 2026'])
  })

  it('moves between displayed months without changing them', async () => {
    setup()
    cell('2026-11-9').focus()
    await press('End')
    await press('ArrowRight')
    expect(focused()).toBe('2026-12-1')
    expect(titles()).toEqual(['November 2026', 'December 2026'])

    await press('End')
    await press('ArrowRight')
    expect(focused()).toBe('2027-1-1')
    expect(titles()).toEqual(['December 2026', 'January 2027'])
  })

  it('leaves the focus on the Next button after using the keyboard', async () => {
    setup()
    cell('2026-11-9').focus()
    await press('ArrowRight', { ctrlKey: true })
    const next = document.querySelector<HTMLElement>('.calendar-nav-next')!
    for (let i = 0; i < 3; i++) {
      next.focus()
      fireEvent.click(next)
      await wait()
      expect(next).toHaveFocus()
    }
  })
})

it('the year view has no Next button', () => {
  Element.prototype.scrollTo = () => {}
  render(<DtCalendar />)
  expect(document.querySelector('button.calendar-nav-next')).not.toBeNull()
  fireEvent.click(document.querySelector('.calendar-year-btn')!)
  expect(document.querySelector('.calendar-year-item')).not.toBeNull()
  expect(document.querySelector('button.calendar-nav-next')).toBeNull()
})
