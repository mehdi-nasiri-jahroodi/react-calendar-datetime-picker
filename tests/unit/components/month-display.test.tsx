import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { act, render, fireEvent } from '@testing-library/react'
import { DtCalendar } from '../../../src'
import type { Day, Range } from '../../../src'
import { dayId } from './calendar-helpers'

const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
const cell = (id: string) =>
  document.querySelector<HTMLElement>(`[id^="day-${id}-"]`)!
const press = async (key: string, init = {}) => {
  fireEvent.keyDown(document.activeElement!, { key, ...init })
  // The month changes first, then the focus moves
  await wait()
  await wait()
}
const focused = () => dayId(document.activeElement)?.replace('day-', '')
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

      // One week after the first day of the month
      cell(id).focus()
      await press('ArrowDown')
      expect(focused()).toBe(id.replace(/1$/, '8'))
    }
  )
})

// November 29, 2026 is a Sunday, and January 1, 2027 is a Friday. Aban and Azar
// 1405 have 30 days, and 1 Azar 1405 is a Sunday.
describe('arrow keys after clicking a week in two months', () => {
  const days = {
    gregorian: { year: 2026, month: 12, day: 15 },
    jalali: { year: 1405, month: 9, day: 15 }
  }

  it.each([
    ['gregorian', '2026-12-2', 'ArrowUp', '2026-11-25'],
    ['gregorian', '2026-12-1', 'ArrowLeft', '2026-11-30'],
    ['gregorian', '2026-11-30', 'ArrowUp', '2026-11-23'],
    ['gregorian', '2026-11-29', 'ArrowLeft', '2026-11-28'],
    ['gregorian', '2026-12-30', 'ArrowDown', '2027-1-6'],
    ['gregorian', '2026-12-31', 'ArrowRight', '2027-1-1'],
    ['gregorian', '2027-1-1', 'ArrowDown', '2027-1-8'],
    ['gregorian', '2027-1-1', 'ArrowUp', '2026-12-25'],
    ['gregorian', '2027-1-1', 'ArrowRight', '2027-1-2'],
    ['gregorian', '2027-1-1', 'ArrowLeft', '2026-12-31'],
    ['jalali', '1405-9-2', 'ArrowUp', '1405-8-25'],
    ['jalali', '1405-9-29', 'ArrowDown', '1405-10-6'],
    ['jalali', '1405-10-1', 'ArrowDown', '1405-10-8'],
    ['jalali', '1405-10-1', 'ArrowLeft', '1405-9-30']
  ] as const)('%s, %s and %s: %s', async (system, clicked, key, expected) => {
    render(
      <DtCalendar
        calendarSystem={system}
        locale='en'
        type='week'
        initValue={days[system]}
      />
    )
    cell(clicked).focus()
    fireEvent.click(cell(clicked))
    await wait()
    await press(key)
    expect(focused()).toBe(expected)
  })

  it('goes on for several weeks, and selects the last one', async () => {
    const onChange = vi.fn()
    render(
      <DtCalendar type='week' initValue={days.gregorian} onChange={onChange} />
    )
    cell('2026-12-23').focus()
    fireEvent.click(cell('2026-12-23'))
    await wait()
    for (const expected of ['2026-12-30', '2027-1-6', '2027-1-13']) {
      await press('ArrowDown')
      expect(focused()).toBe(expected)
    }
    await press('Enter')
    expect(onChange.mock.lastCall![0]).toMatchObject({
      from: { year: 2027, month: 1, day: 10 },
      to: { year: 2027, month: 1, day: 16 }
    })
  })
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

  it('leaves the focus on a button that is clicked right after Ctrl and an arrow key', async () => {
    render(
      <DtCalendar
        numberOfMonths={2}
        initValue={{ year: 2026, month: 12, day: 9 }}
      />
    )
    // 2 January stays visible, so the focused day doesn't change
    cell('2027-1-2').focus()
    fireEvent.click(cell('2027-1-2'))
    await wait()
    fireEvent.keyDown(document.activeElement!, {
      key: 'ArrowRight',
      ctrlKey: true
    })
    expect(titles()).toEqual(['January 2027', 'February 2027'])
    // The day did not get the focus yet
    const previous = document.querySelector<HTMLButtonElement>(
      '.calendar-header button'
    )!
    previous.focus()
    fireEvent.click(previous)
    await wait()
    expect(titles()).toEqual(['December 2026', 'January 2027'])
    expect(previous).toHaveFocus()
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
