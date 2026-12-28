/**
 * Conversion between the Jalali and Gregorian calendars.
 *
 * Both calendars are converted to a number of days, so the time and timezone
 * don't matter. Leap years follow the 33-year cycle, the same one as isLeapYear.
 * It gives the official calendar for the years that are tested, 1800 to 2100.
 */

const DAY_MS = 24 * 60 * 60 * 1000

interface CalendarDate {
  year: number
  month: number
  day: number
}

/** A Date only supports years up to about 275,000, and gives NaN after that */
const checkDate = (date: CalendarDate): CalendarDate => {
  if (Number.isNaN(date.day)) throw new Error('The year is not supported')
  return date
}

/** Days from 1970-01-01 to a Gregorian date */
const gregorianToDays = ({ year, month, day }: CalendarDate): number =>
  // Not Date.UTC, because it reads the years 0 to 99 as 1900 to 1999
  new Date(0).setUTCFullYear(year, month - 1, day) / DAY_MS

/** Days before a Jalali year, with 8 leap years in every 33 years */
const daysBeforeYear = (year: number): number =>
  365 * year + Math.floor((8 * year + 21) / 33)

/** Days before a month: the first 6 months have 31 days, the others 30 */
const daysBeforeMonth = (month: number): number =>
  month <= 7 ? (month - 1) * 31 : (month - 1) * 30 + 6

// 1 Farvardin 1403 is 20 March 2024
const OFFSET =
  gregorianToDays({ year: 2024, month: 3, day: 20 }) - daysBeforeYear(1403)

export function toJalali(date: CalendarDate): CalendarDate {
  const days = gregorianToDays(date) - OFFSET

  // The Jalali year starts in March, so before that it is still the previous one
  let year = date.year - 621
  if (days < daysBeforeYear(year)) year--

  const dayOfYear = days - daysBeforeYear(year)
  const month =
    dayOfYear < 186
      ? Math.floor(dayOfYear / 31) + 1
      : Math.floor((dayOfYear - 6) / 30) + 1

  return checkDate({
    year,
    month,
    day: dayOfYear - daysBeforeMonth(month) + 1
  })
}

export function toGregorian({ year, month, day }: CalendarDate): CalendarDate {
  const days = OFFSET + daysBeforeYear(year) + daysBeforeMonth(month) + day - 1
  const date = new Date(days * DAY_MS)

  return checkDate({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate()
  })
}
