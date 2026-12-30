/**
 * Compares the calendar on the screen and the date helpers with real dates:
 * events with a known date, and random dates from the calendar of the JavaScript
 * engine (Intl). No expected value comes from this library.
 */
import type { ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  DtCalendar,
  addDays,
  addMonths,
  addYears,
  endOfMonth,
  endOfYear,
  getDaysInRange,
  getDifferenceInDays,
  getDifferenceInMonths,
  getDifferenceInYears,
  getEndOfWeek,
  getStartOfWeek,
  gregorianToJalali,
  isAfter,
  isBefore,
  isBetween,
  isLeapYear,
  isSameDay,
  isSameMonth,
  isSameYear,
  isValidDay,
  jalaliToGregorian,
  startOfMonth,
  startOfYear,
  subtractDays,
  subtractMonths,
  subtractYears
} from '../../src'
import type { Day } from '../../src'
import { KNOWN_DATES, toDay } from './fixtures/known-dates'
import { dayId } from './components/calendar-helpers'

const DAY_MS = 24 * 60 * 60 * 1000
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const systems = ['gregorian', 'jalali'] as const
type System = (typeof systems)[number]

const pad = (value: number) => String(value).padStart(2, '0')
const toText = ({ year, month, day }: Day) =>
  `${year}-${pad(month)}-${pad(day)}`

// ---- The real calendar: Intl, with days as times in UTC ----

const intl = (system: System, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(
    `en-u-ca-${system === 'jalali' ? 'persian' : 'gregory'}-nu-latn`,
    { timeZone: 'UTC', ...options }
  )
const numbers = { year: 'numeric', month: 'numeric', day: 'numeric' } as const
const formats = {
  gregorian: intl('gregorian', numbers),
  jalali: intl('jalali', numbers)
}
const monthNames = {
  gregorian: intl('gregorian', { month: 'long' }),
  jalali: intl('jalali', { month: 'long' })
}
const realDay = (time: number, system: System): Day => {
  const parts = Object.fromEntries(
    formats[system].formatToParts(time).map(({ type, value }) => [type, value])
  )
  return { year: +parts.year, month: +parts.month, day: +parts.day }
}
const realWeekday = (time: number) => new Date(time).getUTCDay()

/** The number of days of each month, such as '2024-2': 29 */
const monthLengths = Object.fromEntries(
  systems.map((system) => {
    const lengths: Record<string, number> = {}
    const end = Date.UTC(2111, 0, 1)
    for (let time = Date.UTC(1889, 0, 1); time < end; time += DAY_MS) {
      const { year, month, day } = realDay(time, system)
      lengths[`${year}-${month}`] = day
    }
    return [system, lengths]
  })
) as Record<System, Record<string, number>>

/** The same dates every time, so that a failure can be repeated */
const randomDates = (count: number) => {
  let seed = 48
  const random = (max: number) => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31
    return Math.floor((seed / 2 ** 31) * max)
  }
  const start = Date.UTC(1900, 0, 1)
  const days = (Date.UTC(2100, 0, 1) - start) / DAY_MS
  return Array.from({ length: count }, () => ({
    time: start + random(days) * DAY_MS,
    amount: random(800),
    weekStart: random(7)
  }))
}

// ---- What the calendar shows ----

type Props = ComponentProps<typeof DtCalendar>
const show = (calendarSystem: System, initValue: Day, props: object = {}) =>
  render(
    <DtCalendar
      {...({ calendarSystem, locale: 'en', initValue, ...props } as Props)}
    />
  )
const title = () => screen.getByRole('grid').getAttribute('aria-label')
const headers = () =>
  screen.getAllByRole('columnheader').map(({ textContent }) => textContent)
const cells = () => Array.from(document.querySelectorAll('[role=gridcell]'))
const idOf = ({ year, month, day }: Day) => `day-${year}-${month}-${day}`

describe.each(['UTC', 'America/New_York', 'Asia/Tehran'])('in %s', (zone) => {
  beforeEach(() => {
    vi.stubEnv('TZ', zone)
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  describe.each(systems)('the %s calendar', (system) => {
    it.each(KNOWN_DATES)('shows $event on $weekday', (date) => {
      const onChange = vi.fn()
      const day = toDay(date[system])
      // Another day of the month, so that a click selects the known one
      const other = { ...day, day: day.day === 15 ? 16 : 15 }
      show(system, other, { onChange })
      expect(title()).toBe(date.titles[system])

      const cell = document.querySelector(`[id^="${idOf(day)}-"]`)!
      expect(cell).toHaveTextContent(String(day.day))
      const column = Array.from(cell.parentElement!.children).indexOf(cell)
      expect(headers()[column]).toBe(date.weekday)

      fireEvent.click(cell)
      const { year, month, day: number } = toDay(date.gregorian)
      expect(onChange.mock.calls[0].slice(0, 2)).toEqual([
        day,
        new Date(year, month - 1, number)
      ])
    })

    it('shows random dates from 1900 to 2099 like Intl', () => {
      const differences: string[] = []
      const compare = (what: string, actual: unknown, expected: unknown) => {
        if (actual !== expected) {
          differences.push(`${what}: ${actual}, expected ${expected}`)
        }
      }
      for (const { time, weekStart } of randomDates(60)) {
        const day = realDay(time, system)
        show(system, day, { weekStart })
        const name = monthNames[system].format(time)
        compare(toText(day), title(), `${name} ${day.year}`)

        const weekdays = headers()
        compare(toText(day), weekdays[0], WEEKDAYS[weekStart])
        const all = cells()
        const index = all.findIndex((cell) => dayId(cell) === idOf(day))
        compare(`${toText(day)} is shown`, index >= 0, true)
        // Every other cell is as many days away as it is on a real calendar
        all.forEach((cell, i) => {
          const id = String(dayId(cell))
          const cellTime = time + (i - index) * DAY_MS
          compare('cell', id, idOf(realDay(cellTime, system)))
          compare(id, weekdays[i % 7], WEEKDAYS[realWeekday(cellTime)])
        })
        cleanup()
      }
      expect(differences).toEqual([])
      // It renders many calendars, which is slow on some machines
    }, 30_000)
  })

  it.each(KNOWN_DATES)('converts $event', ({ gregorian, jalali }) => {
    expect(toText(gregorianToJalali(toDay(gregorian)))).toBe(jalali)
    expect(toText(jalaliToGregorian(toDay(jalali)))).toBe(gregorian)
  })

  it.each(systems)(
    'has the same %s results as Intl',
    (system) => {
      const differences: string[] = []
      const compare = (what: string, actual: unknown, expected: unknown) => {
        const [a, b] = [actual, expected].map((value) =>
          value && typeof value === 'object'
            ? [value]
                .flat()
                .map((day) => toText(day as Day))
                .join()
            : value
        )
        if (a !== b) differences.push(`${what}: ${a}, expected ${b}`)
      }

      for (const { time, amount, weekStart } of randomDates(500)) {
        const day = realDay(time, system)
        const { year, month } = day
        const text = `${toText(day)}, ${amount}, ${weekStart}`
        const at = (days: number) => realDay(time + days * DAY_MS, system)
        const lengthOf = (y: number, m: number) =>
          monthLengths[system][`${y}-${m}`]
        // A month without that day gives its last day, like Temporal and date-fns
        const inMonths = (months: number): Day => {
          const count = year * 12 + month - 1 + months
          const [y, m] = [Math.floor(count / 12), (count % 12) + 1]
          return { year: y, month: m, day: Math.min(day.day, lengthOf(y, m)) }
        }
        const months = amount % 40
        const years = amount % 9
        const sinceWeekStart = (realWeekday(time) - weekStart + 7) % 7
        const later = at(amount)

        compare(`addDays ${text}`, addDays(day, amount, system), later)
        compare(
          `subtractDays ${text}`,
          subtractDays(day, amount, system),
          at(-amount)
        )
        compare(
          `addMonths ${text}`,
          addMonths(day, months, system),
          inMonths(months)
        )
        compare(
          `subtractMonths ${text}`,
          subtractMonths(day, months, system),
          inMonths(-months)
        )
        compare(
          `addYears ${text}`,
          addYears(day, years, system),
          inMonths(years * 12)
        )
        compare(
          `subtractYears ${text}`,
          subtractYears(day, years, system),
          inMonths(-years * 12)
        )
        compare(
          `getDifferenceInDays ${text}`,
          getDifferenceInDays(later, day, system),
          amount
        )
        compare(
          `getStartOfWeek ${text}`,
          getStartOfWeek(day, weekStart, system),
          at(-sinceWeekStart)
        )
        compare(
          `getEndOfWeek ${text}`,
          getEndOfWeek(day, weekStart, system),
          at(6 - sinceWeekStart)
        )
        compare(`startOfMonth ${text}`, startOfMonth(day), { ...day, day: 1 })
        compare(`endOfMonth ${text}`, endOfMonth(day, system), {
          ...day,
          day: lengthOf(year, month)
        })
        compare(`startOfYear ${text}`, startOfYear(day), {
          year,
          month: 1,
          day: 1
        })
        compare(`endOfYear ${text}`, endOfYear(day, system), {
          year,
          month: 12,
          day: lengthOf(year, 12)
        })
        compare(
          `isLeapYear ${text}`,
          isLeapYear(year, system),
          system === 'jalali'
            ? lengthOf(year, 12) === 30
            : lengthOf(year, 2) === 29
        )
        const lastDay = { ...day, day: lengthOf(year, month) }
        compare(`isValidDay ${text}`, isValidDay(lastDay, system), true)
        compare(
          `isValidDay after the month of ${text}`,
          isValidDay({ ...day, day: lastDay.day + 1 }, system),
          false
        )
        const length = amount % 45
        compare(
          `getDaysInRange ${text}`,
          getDaysInRange({ from: day, to: at(length) }, system),
          Array.from({ length: length + 1 }, (_, i) => at(i))
        )
        compare(`isBefore ${text}`, isBefore(day, at(1), system), true)
        compare(`isBefore itself ${text}`, isBefore(day, day, system), false)
        compare(`isAfter ${text}`, isAfter(day, at(-1), system), true)
        compare(`isAfter itself ${text}`, isAfter(day, day, system), false)
        compare(`isSameDay ${text}`, isSameDay(day, at(0), system), true)
        compare(
          `isSameDay tomorrow ${text}`,
          isSameDay(day, at(1), system),
          false
        )
        compare(
          `isBetween ${text}`,
          isBetween(day, at(-1), at(1), system),
          true
        )
        compare(
          `isBetween, one day late, ${text}`,
          isBetween(day, at(-2), at(-1), system),
          false
        )
        // The next day is in another month or year only on the last day of it
        const isLastOfMonth = day.day === lengthOf(year, month)
        compare(`isSameMonth ${text}`, isSameMonth(day, at(1)), !isLastOfMonth)
        compare(
          `isSameYear ${text}`,
          isSameYear(day, at(1)),
          !(isLastOfMonth && month === 12)
        )
      }
      expect(differences).toEqual([])
    },
    30_000
  )
})

describe('getStartOfWeek and getEndOfWeek', () => {
  it.each([
    // The Moon landing was on a Sunday
    ['gregorian', '1969-07-20', 0, '1969-07-20', '1969-07-26'],
    ['gregorian', '1969-07-20', 1, '1969-07-14', '1969-07-20'],
    ['gregorian', '2001-09-11', 1, '2001-09-10', '2001-09-16'],
    // The first day of 2000 was a Saturday
    ['gregorian', '2000-01-01', 0, '1999-12-26', '2000-01-01'],
    ['gregorian', '2024-02-29', 1, '2024-02-26', '2024-03-03'],
    // The Iranian week starts on Saturday, and 22 Bahman 1357 was a Sunday
    ['jalali', '1357-11-22', 6, '1357-11-21', '1357-11-27'],
    // Nowruz 1404 was a Friday, after a leap year
    ['jalali', '1404-01-01', 6, '1403-12-25', '1404-01-01']
  ] as const)(
    '%s, %s with weekStart %i: %s to %s',
    (system, day, weekStart, start, end) => {
      expect(toText(getStartOfWeek(toDay(day), weekStart, system))).toBe(start)
      expect(toText(getEndOfWeek(toDay(day), weekStart, system))).toBe(end)
    }
  )
})

describe('getDaysInRange', () => {
  it.each([
    ['gregorian', ['2024-02-27', '2024-02-28', '2024-02-29', '2024-03-01']],
    // 1900 was not a leap year
    ['gregorian', ['1900-02-27', '1900-02-28', '1900-03-01']],
    ['gregorian', ['1999-12-31', '2000-01-01']],
    ['jalali', ['1403-12-29', '1403-12-30', '1404-01-01', '1404-01-02']],
    ['jalali', ['1404-12-28', '1404-12-29', '1405-01-01']]
  ] as const)('%s, %j', (system, days) => {
    const range = { from: toDay(days[0]), to: toDay(days[days.length - 1]) }
    expect(getDaysInRange(range, system).map(toText)).toEqual(days)
  })

  it('has the 12 days of Christmas', () => {
    const from = toDay('2026-12-25')
    expect(getDaysInRange({ from, to: toDay('2027-01-05') })).toHaveLength(12)
  })
})

describe('isSameMonth and isSameYear', () => {
  it.each([
    // The launch and the landing of Apollo 11
    ['1969-07-16', '1969-07-20', true, true],
    // Days apart, but in another month or year
    ['2025-02-28', '2025-03-01', false, true],
    ['1999-12-31', '2000-01-01', false, false],
    // The same month of another year
    ['1969-07-20', '2019-07-20', false, false],
    // 12 and 22 Bahman 1357, and the last day before Nowruz 1404
    ['1357-11-12', '1357-11-22', true, true],
    ['1403-12-30', '1404-01-01', false, false]
  ])('%s and %s: %s, %s', (first, second, sameMonth, sameYear) => {
    for (const [a, b] of [
      [first, second],
      [second, first]
    ]) {
      expect(isSameMonth(toDay(a), toDay(b))).toBe(sameMonth)
      expect(isSameYear(toDay(a), toDay(b))).toBe(sameYear)
    }
  })
})

describe('the time between two events', () => {
  it.each([
    ['the Apollo 11 flight', 'gregorian', '1969-07-16', '1969-07-24', 8],
    ['the Berlin Wall', 'gregorian', '1961-08-13', '1989-11-09', 10315],
    ['the leap year 2000', 'gregorian', '2000-01-01', '2001-01-01', 366],
    ['the year 1900', 'gregorian', '1900-01-01', '1901-01-01', 365],
    ['12 to 22 Bahman 1357', 'jalali', '1357-11-12', '1357-11-22', 10],
    ['the leap year 1403', 'jalali', '1403-01-01', '1404-01-01', 366],
    ['the year 1404', 'jalali', '1404-01-01', '1405-01-01', 365]
  ] as const)('%s, in days', (_name, system, from, to, days) => {
    expect(getDifferenceInDays(toDay(to), toDay(from), system)).toBe(days)
    expect(getDifferenceInDays(toDay(from), toDay(to), system)).toBe(-days)
  })

  // Only the year and month count, not the day
  it.each([
    ['the Berlin Wall', '1961-08-13', '1989-11-09', 28 * 12 + 3],
    ['New Year', '1999-12-31', '2000-01-01', 1],
    ['a month with other days', '2024-01-31', '2024-01-01', 0]
  ])('%s, in months', (_name, from, to, months) => {
    expect(getDifferenceInMonths(toDay(to), toDay(from))).toBe(months)
    expect(getDifferenceInMonths(toDay(from), toDay(to)) + months).toBe(0)
  })

  it.each([
    ['Albert Einstein', '1879-03-14', '1955-04-18', 76],
    ['Marie Curie, before a birthday', '1867-11-07', '1934-07-04', 66],
    ['Mohammad-Reza Shajarian', '1319-07-01', '1399-07-17', 80],
    ['Sohrab Sepehri, before a birthday', '1307-07-15', '1359-02-01', 51],
    ['the day before a birthday', '2000-05-10', '2018-05-09', 17],
    ['a birthday', '2000-05-10', '2018-05-10', 18],
    ['a baby of one day', '2024-12-31', '2025-01-01', 0]
  ])('the age of %s, in full years', (_name, birth, date, age) => {
    expect(getDifferenceInYears(toDay(date), toDay(birth))).toBe(age)
    // As many full years when the dates are the other way around
    expect(getDifferenceInYears(toDay(birth), toDay(date)) + age).toBe(0)
  })
})
