import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'
import { ko } from '@/locales'

// Esfand 1435, the month of a screenshot of time.ir. It starts on 19 February
// 2057 and ends on 19 March
const esfand = { year: 1435, month: 12, day: 9 }

const gregorianDays = () =>
  [...document.querySelectorAll('.calendar-day-gregorian')].map(
    (element) => element.textContent
  )

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => String(from + index))

describe('showGregorianDays', () => {
  it('shows the Gregorian day under every Jalali day', () => {
    render(
      <DtCalendar
        calendarSystem='jalali'
        initValue={esfand}
        showGregorianDays
      />
    )

    // Also the days of Bahman and Farvardin in the first and last week
    expect(gregorianDays()).toEqual([...range(17, 28), ...range(1, 23)])
    expect(document.querySelector('[id^="day-1435-12-29-"]')).toHaveTextContent(
      '۲۹19'
    )
    expect(
      screen.getByRole('gridcell', { name: '۲۹ اسفند ۱۴۳۵' })
    ).toHaveAccessibleDescription('2057/03/19')
  })

  it('works in DtPicker', () => {
    render(
      <DtPicker calendarSystem='jalali' initValue={esfand} showGregorianDays />
    )
    fireEvent.click(document.querySelector('.calendar-picker-input')!)

    expect(document.querySelector('[id^="day-1435-12-29-"]')).toHaveTextContent(
      '۲۹19'
    )
  })

  it('can be turned on and off', () => {
    const { rerender } = render(
      <DtCalendar calendarSystem='jalali' initValue={esfand} />
    )
    expect(gregorianDays()).toEqual([])

    rerender(
      <DtCalendar
        calendarSystem='jalali'
        initValue={esfand}
        showGregorianDays
      />
    )
    expect(gregorianDays()).toHaveLength(35)
  })

  it('does nothing in the Gregorian calendar', () => {
    render(
      <DtCalendar
        initValue={{ year: 2026, month: 12, day: 9 }}
        showGregorianDays
      />
    )
    expect(gregorianDays()).toEqual([])
  })
})

describe('month numbers', () => {
  it.each([
    ['jalali', 'fa', '۱. فروردین', '۱۲. اسفند', 'اسفند'],
    ['jalali', 'en', '1. Farvardin', '12. Esfand', 'Esfand']
  ] as const)('%s, %s', (calendarSystem, locale, first, last, lastName) => {
    render(<DtCalendar calendarSystem={calendarSystem} locale={locale} />)
    fireEvent.click(document.querySelector('.calendar-month-btn')!)

    const months = document.querySelectorAll('.calendar-month-item')
    expect(months).toHaveLength(12)
    expect(months[0]).toHaveTextContent(first)
    expect(months[11]).toHaveTextContent(last)
    expect(months[11]).toHaveAccessibleName(lastName)
  })

  // Korean month names are numbers already
  it.each([
    ['en', 'September'],
    [ko, '9월']
  ] as const)('are not shown in the Gregorian calendar, %#', (locale, name) => {
    render(<DtCalendar locale={locale} />)
    fireEvent.click(document.querySelector('.calendar-month-btn')!)

    expect(
      document.querySelectorAll('.calendar-month-item')[8].textContent
    ).toBe(name)
  })
})
