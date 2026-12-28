/**
 * Checks the Jalali calendar against sources outside this library: a published
 * calendar table, the times of the equinox, and the calendar of the JavaScript
 * engine.
 */
import { afterEach, describe, it, expect, vi } from 'vitest'
import { gregorianToJalali, jalaliToGregorian } from '@/utils/date-conversion'
import { getDaysInMonth, isLeapYear } from '@/utils/validation'
import { MARCH_EQUINOXES, PUBLISHED_YEARS } from '../fixtures/jalali-calendar'

const DAY_MS = 24 * 60 * 60 * 1000

const pad = (value: number) => String(value).padStart(2, '0')

const toDay = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return { year, month, day }
}

const toText = ({
  year,
  month,
  day
}: {
  year: number
  month: number
  day: number
}) => `${year}-${pad(month)}-${pad(day)}`

const toJalali = (date: string) => toText(gregorianToJalali(toDay(date)))
const toGregorian = (date: string) => toText(jalaliToGregorian(toDay(date)))

describe('Jalali calendar', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('known dates', () => {
    it.each([
      ['1357-11-22', '1979-02-11'], // Victory of the Iranian revolution
      ['1358-01-12', '1979-04-01'], // Islamic Republic Day
      ['1378-10-11', '2000-01-01'],
      ['1403-12-30', '2025-03-20'], // Last day of a leap year
      ['1405-10-07', '2026-12-28']
    ])('%s is %s', (jalali, gregorian) => {
      expect(toGregorian(jalali)).toBe(gregorian)
      expect(toJalali(gregorian)).toBe(jalali)
    })
  })

  describe('published calendar table', () => {
    it.each(PUBLISHED_YEARS)(
      '%i is from %s to %s, leap year: %s',
      (year, firstDay, lastDay, isLeap) => {
        const lastJalaliDay = `${year}-12-${isLeap ? 30 : 29}`

        expect(toGregorian(`${year}-01-01`)).toBe(firstDay)
        expect(toJalali(firstDay)).toBe(`${year}-01-01`)
        expect(toGregorian(lastJalaliDay)).toBe(lastDay)
        expect(toJalali(lastDay)).toBe(lastJalaliDay)
        expect(isLeapYear(year, 'jalali')).toBe(isLeap)
        expect(getDaysInMonth(year, 12, 'jalali')).toBe(isLeap ? 30 : 29)
      }
    )
  })

  // The official rule: the year starts on the day of the equinox when that is
  // before noon in Iran, and otherwise on the next day. Noon is 08:30 UTC, and it
  // was 08:34:16 until June 1935, when Iran still used the local time of Tehran
  it('starts each year from 1800 to 2100 at the equinox', () => {
    const differences = MARCH_EQUINOXES.flatMap((equinox) => {
      const time = new Date(equinox)
      const noon = Date.parse(
        `${equinox.slice(0, 10)}T${time.getUTCFullYear() <= 1935 ? '08:34:16' : '08:30:00'}Z`
      )
      const firstDay = new Date(time.getTime() + (+time < noon ? 0 : DAY_MS))
        .toISOString()
        .slice(0, 10)
      const newYear = `${time.getUTCFullYear() - 621}-01-01`

      return toJalali(firstDay) === newYear && toGregorian(newYear) === firstDay
        ? []
        : [`${newYear}: expected ${firstDay}, got ${toGregorian(newYear)}`]
    })

    expect(differences).toEqual([])
  })

  // Not independent evidence for leap years: Intl usually uses the same formula
  // for them (ICU). This checks the months and days within each year
  it('has the same days as Intl from 1800 to 2100', () => {
    const format = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      timeZone: 'UTC'
    })
    const differences: string[] = []

    for (
      let time = Date.UTC(1800, 0, 1);
      time < Date.UTC(2101, 0, 1);
      time += DAY_MS
    ) {
      const gregorian = new Date(time).toISOString().slice(0, 10)
      const parts = Object.fromEntries(
        format.formatToParts(time).map(({ type, value }) => [type, value])
      )
      const jalali = `${parts.year}-${pad(+parts.month)}-${pad(+parts.day)}`

      if (toJalali(gregorian) !== jalali || toGregorian(jalali) !== gregorian) {
        differences.push(`${gregorian} is ${jalali}`)
      }
    }

    expect(differences).toEqual([])
  })

  it('has 366 days in the years that isLeapYear calls leap years', () => {
    const newYear = (year: number) =>
      Date.parse(toGregorian(`${year}-01-01`)) / DAY_MS
    const differences: number[] = []

    // From 379, because Date.parse needs Gregorian years with 4 digits
    for (let year = 379; year <= 3000; year++) {
      const days = newYear(year + 1) - newYear(year)
      if (days !== (isLeapYear(year, 'jalali') ? 366 : 365)) {
        differences.push(year)
      }
    }

    expect(differences).toEqual([])
  })

  // The 33-year cycle goes on. The jalaali-js package, used before, starts 1635
  // one day earlier
  it.each([
    ['1634-12-30', '2256-03-20'],
    ['1635-01-01', '2256-03-21']
  ])('keeps the 33-year cycle after 1633: %s is %s', (jalali, gregorian) => {
    expect(toGregorian(jalali)).toBe(gregorian)
    expect(toJalali(gregorian)).toBe(jalali)
  })

  it('throws for years that a Date does not support', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const day = { year: 300000, month: 1, day: 1 }

    expect(() => gregorianToJalali(day)).toThrow('Date conversion failed')
    expect(() => jalaliToGregorian(day)).toThrow('Date conversion failed')
  })
})
