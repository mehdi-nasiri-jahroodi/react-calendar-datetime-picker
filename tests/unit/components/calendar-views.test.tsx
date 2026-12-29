/**
 * The day, month and year views, with the real components. December 1, 2026 is
 * a Tuesday, and 1 Azar 1405 is Sunday, November 22, 2026.
 */
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import type { Day } from '@/types'

type Props = Partial<ComponentProps<typeof DtCalendar>>

const december = (day: number): Day => ({ year: 2026, month: 12, day })
const setup = (props: Props = {}) =>
  render(
    <DtCalendar
      {...({ initValue: december(9), ...props } as ComponentProps<
        typeof DtCalendar
      >)}
    />
  )
const cell = (day: number, month = 12, year = 2026) =>
  document.getElementById(`day-${year}-${month}-${day}`)!
const button = (name: string) => screen.getByRole('button', { name })
const names = (role: string) =>
  screen.getAllByRole(role).map((element) => element.getAttribute('aria-label'))
const ids = (selector: string) =>
  Array.from(document.querySelectorAll(selector), ({ id }) => id)
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 9, 12))
  // jsdom has no layout, so it can't scroll the list of years
  Element.prototype.scrollTo = () => {}
})
afterEach(() => {
  vi.useRealTimers()
})

describe('the days of a month', () => {
  it('fill whole weeks in the Gregorian calendar', () => {
    setup()
    expect(ids('[role=gridcell]')).toEqual([
      'day-2026-11-29',
      'day-2026-11-30',
      ...range(1, 31).map((day) => `day-2026-12-${day}`),
      'day-2027-1-1',
      'day-2027-1-2'
    ])
    expect(cell(30, 11)).toHaveAccessibleName('30 November 2026')
    expect(cell(31)).toHaveAccessibleName('31 December 2026')
    expect(cell(1, 1, 2027)).toHaveAccessibleName('1 January 2027')
  })

  it('fill whole weeks in the Jalali calendar', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 24 }
    })
    expect(ids('[role=gridcell]')).toEqual([
      'day-1405-8-30',
      ...range(1, 30).map((day) => `day-1405-9-${day}`),
      ...range(1, 4).map((day) => `day-1405-10-${day}`)
    ])
    expect(cell(24, 9, 1405)).toHaveAccessibleName('۲۴ آذر ۱۴۰۵')
    expect(cell(24, 9, 1405)).toHaveTextContent('۲۴')
  })

  it.each([
    [2023, 2, 28],
    [2024, 2, 29],
    [2026, 4, 30]
  ])('end on the last day of %i/%i', (year, month, lastDay) => {
    setup({ initValue: { year, month, day: 1 } })
    expect(ids('[role=gridcell]:not(.calendar-day-other-month)').pop()).toBe(
      `day-${year}-${month}-${lastDay}`
    )
  })

  it('mark today', () => {
    setup()
    expect(ids('[aria-current=date]')).toEqual(['day-2026-12-9'])
    expect(cell(9)).toHaveAccessibleName('9 December 2026, Today')
  })

  it('are shown for every month of numberOfMonths', () => {
    setup({ numberOfMonths: 3 })
    expect(names('grid')).toEqual([
      'December 2026',
      'January 2027',
      'February 2027'
    ])
    // A day is not repeated in the month before or after it
    expect(document.querySelectorAll('#day-2027-1-1')).toHaveLength(1)
    expect(ids('button[role=gridcell]')).toHaveLength(31 + 31 + 28)
  })
})

describe('the weekdays', () => {
  // From Sunday to Saturday
  const latin = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  const persian = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
  const gregorian = {
    calendarSystem: 'gregorian',
    initValue: december(9),
    getDate: (day: number) => new Date(2026, 11, day),
    defaultWeekStart: 0,
    weekend: [0, 6]
  } as const
  const jalali = {
    calendarSystem: 'jalali',
    initValue: { year: 1405, month: 9, day: 24 },
    getDate: (day: number) => new Date(2026, 10, 21 + day),
    defaultWeekStart: 6,
    weekend: [4, 5]
  } as const

  const cases = [gregorian, jalali].flatMap((calendar) =>
    (['en', 'fa'] as const).flatMap((locale) =>
      ([undefined, 0, 1, 2, 3, 4, 5, 6] as const).map(
        (weekStart) =>
          [calendar.calendarSystem, locale, weekStart, calendar] as const
      )
    )
  )

  it.each(cases)(
    'are above their days for %s, %s and weekStart %s',
    (calendarSystem, locale, weekStart, calendar) => {
      setup({
        calendarSystem,
        locale,
        weekStart,
        initValue: calendar.initValue,
        showWeekend: true
      })
      const weekdays = locale === 'fa' ? persian : latin
      const headers = screen.getAllByRole('columnheader')
      const first = weekStart ?? calendar.defaultWeekStart
      expect(headers.map((header) => header.textContent)).toEqual([
        ...weekdays.slice(first),
        ...weekdays.slice(0, first)
      ])

      const rows = within(screen.getByRole('grid')).getAllByRole('row')
      for (const row of rows) {
        within(row)
          .getAllByRole('gridcell')
          .forEach((day, column) => {
            const [, , month, number] = day.id.split('-').map(Number)
            if (month !== calendar.initValue.month) return
            const weekday = calendar.getDate(number).getDay()
            const isWeekend = (calendar.weekend as readonly number[]).includes(
              weekday
            )
            expect(headers[column]).toHaveTextContent(weekdays[weekday])
            expect(day.classList.contains('calendar-day-weekend')).toBe(
              isWeekend
            )
            expect(headers[column].classList.contains('calendar-weekend')).toBe(
              isWeekend
            )
          })
      }
    }
  )

  it('do not mark the weekend by default', () => {
    setup()
    expect(
      document.querySelector('.calendar-weekend, .calendar-day-weekend')
    ).toBeNull()
  })
})

describe('the styles of the selected days', () => {
  it.each([
    ['range', 10, 13],
    ['week', 13, 19]
  ] as const)('mark the start and end of a %s', (type, from, to) => {
    setup({
      type,
      initValue: { from: december(from), to: december(to) }
    } as Props)
    expect(ids('.calendar-day-range-start')).toEqual([`day-2026-12-${from}`])
    expect(ids('.calendar-day-in-range')).toEqual(
      range(from + 1, to - 1).map((day) => `day-2026-12-${day}`)
    )
    expect(ids('.calendar-day-range-end')).toEqual([`day-2026-12-${to}`])
  })
})

describe('type week', () => {
  // December 16 is a Wednesday
  const week = (from: number, to: number) => ({
    from: expect.objectContaining(december(from)),
    to: expect.objectContaining(december(to))
  })

  it.each([
    [undefined, 13, 19],
    [1, 14, 20],
    [6, 12, 18]
  ] as const)(
    'selects the whole week with weekStart %s',
    (weekStart, from, to) => {
      const onChange = vi.fn()
      setup({ type: 'week', initValue: null, weekStart, onChange })
      fireEvent.click(cell(16))
      expect(onChange.mock.lastCall?.slice(0, 2)).toEqual([
        week(from, to),
        { from: new Date(2026, 11, from), to: new Date(2026, 11, to) }
      ])
      expect(ids('[role=gridcell][aria-selected=true]')).toEqual(
        range(from, to).map((day) => `day-2026-12-${day}`)
      )
    }
  )

  it.each([
    ['the mouse', () => fireEvent.click(cell(16))],
    [
      'Enter',
      () => {
        fireEvent.keyDown(cell(9), { key: 'ArrowDown' })
        fireEvent.keyDown(cell(16), { key: 'Enter' })
      }
    ]
  ])('gives onDateSelect the picked day with %s', (_name, pick) => {
    const onDateSelect = vi.fn()
    setup({ type: 'week', initValue: null, onDateSelect })
    pick()
    expect(onDateSelect.mock.calls).toEqual([[december(16)]])
  })
})

describe('the header', () => {
  it('goes to the month and year before and after', () => {
    setup()
    fireEvent.click(button('next'))
    expect(names('grid')).toEqual(['January 2027'])
    fireEvent.click(button('previous'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['November 2026'])
  })

  it('goes past the last month of a Jalali year', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 12, day: 1 }
    })
    fireEvent.click(button('بعدی'))
    expect(names('grid')).toEqual(['فروردین ۱۴۰۶'])
  })
})

describe('the month view', () => {
  it('shows a month after it is picked', () => {
    setup()
    fireEvent.click(button('December'))
    expect(names('grid')).toEqual(['Select month'])
    expect(names('gridcell')).toHaveLength(12)
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('December')

    fireEvent.click(screen.getByRole('gridcell', { name: 'March' }))
    expect(names('grid')).toEqual(['March 2026'])
  })

  it('goes back to the days, or on to the years', () => {
    setup()
    fireEvent.click(button('December'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['December 2026'])

    fireEvent.click(button('December'))
    fireEvent.click(button('next'))
    expect(names('grid')).toEqual(['Select year'])
  })

  it('numbers the Jalali months', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 1 }
    })
    fireEvent.click(button('آذر'))
    const months = screen.getAllByRole('gridcell')
    expect(months[0]).toHaveTextContent('۱. فروردین')
    expect(months[11]).toHaveTextContent('۱۲. اسفند')
    expect(document.querySelector('.calendar-core')).toHaveAttribute(
      'dir',
      'rtl'
    )
  })
})

describe('the year view', () => {
  it('shows the months after a year is picked, and keeps the month', () => {
    setup()
    fireEvent.click(button('2026'))
    expect(names('grid')).toEqual(['Select year'])
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('2026')

    fireEvent.click(screen.getByRole('gridcell', { name: '2020' }))
    expect(names('grid')).toEqual(['Select month'])
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('December')
    fireEvent.click(screen.getByRole('gridcell', { name: 'February' }))
    // A leap year
    expect(names('grid')).toEqual(['February 2020'])
    expect(cell(29, 2, 2020)).toBeInTheDocument()
  })

  it('goes back to the months', () => {
    setup()
    fireEvent.click(button('2026'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['Select month'])
  })

  it('shows Jalali years in Persian', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 1 }
    })
    fireEvent.click(button('۱۴۰۵'))
    fireEvent.click(screen.getByRole('gridcell', { name: '۱۴۰۳' }))
    fireEvent.click(screen.getByRole('gridcell', { name: 'اسفند' }))
    // A leap year
    expect(cell(30, 12, 1403)).toBeInTheDocument()
  })

  it.each([
    [undefined, 'calendar-years-grid'],
    ['grid', 'calendar-years-grid'],
    ['list', 'calendar-years-list']
  ] as const)('with yearListStyle %s has %s', (yearListStyle, className) => {
    setup({ yearListStyle })
    fireEvent.click(button('2026'))
    const { classList } = screen.getByRole('grid')
    expect(
      ['calendar-years-grid', 'calendar-years-list'].filter((name) =>
        classList.contains(name)
      )
    ).toEqual([className])
  })
})

describe('calendarSystem', () => {
  it.each([
    [undefined, 'December 2026'],
    ['gregorian', 'December 2026'],
    ['ge', 'December 2026'],
    ['jalali', 'Azar 1405'],
    ['ja', 'Azar 1405']
  ] as const)('%s shows %s', (calendarSystem, month) => {
    setup({
      calendarSystem,
      locale: 'en',
      initValue: new Date(2026, 11, 15)
    })
    expect(names('grid')).toEqual([month])
  })

  it('can change', () => {
    const initValue = new Date(2026, 11, 15)
    const { rerender } = render(
      <DtCalendar locale='en' initValue={initValue} />
    )
    rerender(
      <DtCalendar locale='en' calendarSystem='jalali' initValue={initValue} />
    )
    expect(names('grid')).toEqual(['Azar 1405'])
    expect(ids('[role=gridcell][aria-selected=true]')).toEqual([
      'day-1405-9-24'
    ])
  })
})

describe('customization', () => {
  it('adds the classes to the parts of the calendar', () => {
    setup({
      customization: {
        classes: {
          header: 'my-header',
          days: 'my-days',
          months: 'my-months',
          years: 'my-years'
        }
      }
    })
    expect(document.querySelector('.my-header')).toContainElement(
      button('next')
    )
    expect(screen.getByRole('grid', { name: 'December 2026' })).toHaveClass(
      'my-days'
    )
    fireEvent.click(button('December'))
    expect(screen.getByRole('grid', { name: 'Select month' })).toHaveClass(
      'my-months'
    )
    fireEvent.click(button('2026'))
    expect(screen.getByRole('grid', { name: 'Select year' })).toHaveClass(
      'my-years'
    )
  })

  it('shows the icons in the right buttons', () => {
    setup({
      customization: {
        icons: { next: () => <i>Forward</i>, previous: () => <i>Back</i> }
      }
    })
    expect(screen.getByTitle('next')).toHaveTextContent('Forward')
    expect(screen.getByTitle('previous')).toHaveTextContent('Back')
  })
})

describe('withTime', () => {
  const initValue = { ...december(9), hour: 14, minute: 5 }
  const select = (name: string) => screen.getByRole('combobox', { name })
  const pick = (element: HTMLElement, value: string) =>
    fireEvent.change(element, { target: { value } })

  it.each([undefined, 'YYYY/MM/DD', 'YYYY-MM-DD HH:mm'])(
    'uses 24 hours with dateFormat %s',
    (dateFormat) => {
      setup({ withTime: true, dateFormat, initValue })
      expect(select('Hour')).toHaveDisplayValue('14')
      expect(select('Minute')).toHaveDisplayValue('05')
      expect(screen.queryByRole('combobox', { name: 'AM/PM' })).toBeNull()
    }
  )

  it.each(['YYYY-MM-DD hh:mm A', 'DD/MM/YYYY hh:mm a'])(
    'uses 12 hours with dateFormat %s',
    (dateFormat) => {
      setup({ withTime: true, dateFormat, initValue })
      expect(select('Hour')).toHaveDisplayValue(/^0?2$/)
      expect(select('AM/PM')).toHaveDisplayValue('PM')
    }
  )

  it('changes only the time', () => {
    const onChange = vi.fn()
    setup({ withTime: true, initValue, onChange })
    pick(select('Hour'), '8')
    expect(onChange.mock.calls).toEqual([
      [
        { ...december(9), hour: 8, minute: 5 },
        new Date(2026, 11, 9, 8, 5),
        '2026/12/09 08:05'
      ]
    ])
  })

  it('has no time selector without withTime, or for multi', () => {
    const { unmount } = setup({ initValue })
    expect(screen.queryByRole('combobox')).toBeNull()
    unmount()
    setup({ type: 'multi', withTime: true, initValue: [initValue] })
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  it('changes the time of the start or the end of a range', () => {
    const onChange = vi.fn()
    const from = { ...december(9), hour: 9, minute: 0 }
    const to = { ...december(10), hour: 17, minute: 0 }
    setup({ type: 'range', withTime: true, initValue: { from, to }, onChange })
    const [fromHour, toHour] = screen.getAllByRole('combobox', { name: 'Hour' })
    expect(fromHour).toHaveDisplayValue('09')
    expect(toHour).toHaveDisplayValue('17')

    pick(toHour, '18')
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from,
      to: { ...to, hour: 18 }
    })
    pick(fromHour, '10')
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: { ...from, hour: 10 },
      to: { ...to, hour: 18 }
    })
  })
})
