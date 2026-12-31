/**
 * Value normalization utilities
 * Handles converting various input formats to normalized Day/Range/Multi objects
 */

import type {
  Day,
  Range,
  Multi,
  Week,
  CalendarLocale,
  CalendarType
} from '../types'
import type { CalendarError } from '../types/calendar'
import { dateToDay, gregorianToJalali } from './date-conversion'
import {
  dayToString,
  formatDateForInput,
  parseDateString,
  parseDateWithFormat,
  removeTimeFormat,
  removeTimeTokens,
  toEnglishAmPm,
  toEnglishNumeral,
  type AmPmLabels
} from './formatting'
import { getWeekBounds } from './calendar-grid'
import {
  addDays,
  endOfDay,
  getDifferenceInDays,
  startOfDay
} from './date-comparison'
import { compareDays, isValidDay } from './validation'
import {
  END_TIME,
  resolveTime,
  START_TIME
} from '../hooks/useCalendarState/helpers/time'

/**
 * Check if we're in development mode
 * Uses a simple check that works in both browser and Node environments
 */
const isDevelopment = (() => {
  try {
    // Check for common development indicators
    if (typeof window !== 'undefined') {
      // Browser environment - check for dev tools or localhost
      return (
        window.location?.hostname === 'localhost' ||
        window.location?.hostname === '127.0.0.1' ||
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).__DEV__ === true
      )
    }
    // Node environment - assume development unless explicitly set to production
    return true // Default to showing warnings in Node (can be overridden)
  } catch {
    return false // If we can't determine, don't show warnings
  }
})()

/**
 * Type guards
 */
export function isDayObject(value: unknown): value is Day {
  return (
    typeof value === 'object' &&
    value !== null &&
    'year' in value &&
    'month' in value &&
    'day' in value &&
    typeof (value as Day).year === 'number' &&
    typeof (value as Day).month === 'number' &&
    typeof (value as Day).day === 'number'
  )
}

/**
 * Check for a missing value. Numbers are never missing: 0 is January 1, 1970,
 * and NaN is an invalid timestamp.
 */
export function isEmptyInput(value: unknown): boolean {
  return !value && typeof value !== 'number'
}

/**
 * Check for a range in any supported date format. `to` is null while only the
 * start is picked.
 */
function isRangeInput(value: unknown): value is { from: unknown; to: unknown } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'from' in value &&
    'to' in value &&
    !isEmptyInput(value.from)
  )
}

/**
 * Check if two values are structurally equal
 * Handles Day, Range, and Multi types
 * Dates and timestamps are compared by minute, the precision of the calendar
 * @param ignoreTime - Compare only the days
 */
export function areValuesEqual(
  v1: unknown,
  v2: unknown,
  ignoreTime = false
): boolean {
  // Object.is, because NaN === NaN is false
  if (v1 === v2 || Object.is(v1, v2)) return true

  // Treat null and undefined as equal (both mean "no value")
  if ((v1 === null || v1 === undefined) && (v2 === null || v2 === undefined)) {
    return true
  }

  if (!v1 || !v2) return false

  // Check Day equality
  if (isDayObject(v1) && isDayObject(v2)) {
    return (
      v1.year === v2.year &&
      v1.month === v2.month &&
      v1.day === v2.day &&
      (ignoreTime ||
        ((v1.hour || 0) === (v2.hour || 0) &&
          (v1.minute || 0) === (v2.minute || 0)))
    )
  }

  // Handle Date objects and timestamps
  if (
    (v1 instanceof Date && v2 instanceof Date) ||
    (typeof v1 === 'number' && typeof v2 === 'number')
  ) {
    return areValuesEqual(
      dateToDay(new Date(v1), 'gregorian'),
      dateToDay(new Date(v2 as Date | number), 'gregorian'),
      ignoreTime
    )
  }

  // Handle comparison between Date and Day objects
  // For now, we'll assume gregorian calendar for Date comparison
  // This is a limitation but covers the most common case
  if (v1 instanceof Date && isDayObject(v2)) {
    const dayFromDate = dateToDay(v1, 'gregorian')
    return areValuesEqual(dayFromDate, v2, ignoreTime)
  }
  if (isDayObject(v1) && v2 instanceof Date) {
    const dayFromDate = dateToDay(v2, 'gregorian')
    return areValuesEqual(v1, dayFromDate, ignoreTime)
  }

  // Check Range equality
  if (isRangeInput(v1) && isRangeInput(v2)) {
    return (
      areValuesEqual(v1.from, v2.from, ignoreTime) &&
      areValuesEqual(v1.to, v2.to, ignoreTime)
    )
  }

  // Check Multi equality
  if (Array.isArray(v1) && Array.isArray(v2)) {
    if (v1.length !== v2.length) return false
    // Sort logic might be needed if order doesn't matter, but usually order matters or is sorted
    // For now assume same order or just exact match
    return v1.every((day, i) => areValuesEqual(day, v2[i], ignoreTime))
  }

  return false
}

/**
 * Deep equality comparison for normalized calendar value types (Day, Range, Multi, null)
 * Performs content-based comparison instead of reference comparison
 * This is optimized for comparing already-normalized values (unlike areValuesEqual which handles mixed types)
 *
 * @param a - First normalized value to compare
 * @param b - Second normalized value to compare
 * @returns true if values have identical content, false otherwise
 */
export function areNormalizedValuesEqual(
  a: Day | Range | Multi | null | undefined,
  b: Day | Range | Multi | null | undefined
): boolean {
  // Handle null/undefined cases
  if (a === null || a === undefined) {
    return b === null || b === undefined
  }
  if (b === null || b === undefined) {
    return false
  }

  // Handle Day objects
  if (
    'year' in a &&
    'month' in a &&
    'day' in a &&
    !('from' in a) &&
    !Array.isArray(a)
  ) {
    const dayA = a as Day
    if (
      !(
        'year' in b &&
        'month' in b &&
        'day' in b &&
        !('from' in b) &&
        !Array.isArray(b)
      )
    ) {
      return false
    }
    const dayB = b as Day
    return (
      dayA.year === dayB.year &&
      dayA.month === dayB.month &&
      dayA.day === dayB.day &&
      (dayA.hour ?? undefined) === (dayB.hour ?? undefined) &&
      (dayA.minute ?? undefined) === (dayB.minute ?? undefined)
    )
  }

  // Handle Range objects
  if ('from' in a && 'to' in a && !Array.isArray(a)) {
    const rangeA = a as Range
    if (!('from' in b && 'to' in b && !Array.isArray(b))) {
      return false
    }
    const rangeB = b as Range
    return (
      areNormalizedValuesEqual(rangeA.from, rangeB.from) &&
      areNormalizedValuesEqual(rangeA.to, rangeB.to)
    )
  }

  // Handle Multi (array of Day objects)
  if (Array.isArray(a)) {
    if (!Array.isArray(b)) {
      return false
    }
    const multiA = a as Multi
    const multiB = b as Multi
    if (multiA.length !== multiB.length) {
      return false
    }
    // Compare each Day in the array
    for (let i = 0; i < multiA.length; i++) {
      if (!areNormalizedValuesEqual(multiA[i], multiB[i])) {
        return false
      }
    }
    return true
  }

  // Fallback: reference equality for unknown types
  return a === b
}

/**
 * Check for numeric dates that don't exist. JavaScript reads "2024/02/31" as
 * March 2.
 */
function isImpossibleDate(value: string): boolean {
  const yearFirst = value.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})(?!\d)/)
  const yearLast = value.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?!\d)/)
  const parts = yearFirst
    ? yearFirst.slice(1)
    : yearLast && [yearLast[3], yearLast[1], yearLast[2]]
  if (!parts) return false

  const [year, month, day] = parts.map(Number)
  return !isValidDay({ year, month, day }, 'gregorian')
}

/**
 * Parse a date string. JavaScript reads ISO strings without a time, such as
 * "2024-12-25", as UTC midnight, which is the previous day west of UTC. Read
 * them as local midnight instead.
 */
function parseLocalDate(value: string): Date {
  if (isImpossibleDate(value)) return new Date(NaN)
  const date = new Date(value)
  if (/^\d{4}(-\d{2}){0,2}$/.test(value)) {
    return new Date(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate()
    )
  }
  return date
}

// Jalali and Gregorian years in use are far apart, so the year tells which
// calendar a string is written in
const FIRST_GREGORIAN_YEAR = 1700

/**
 * Parse a date string for the Jalali calendar. Strings with a Gregorian year,
 * such as ISO strings from a server, are converted. Returns null when the
 * string is invalid or its calendar is unclear.
 */
function parseJalaliString(value: string): Day | null {
  const cleaned = toEnglishNumeral(value.trim())

  const match = cleaned.match(
    /^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/
  )
  if (match && Number(match[1]) < FIRST_GREGORIAN_YEAR) {
    const [year, month, day] = match.slice(1, 4).map(Number)
    const parsed: Day = { year, month, day }
    if (match[4]) {
      parsed.hour = Number(match[4])
      parsed.minute = Number(match[5])
    }
    return isValidDay(parsed, 'jalali') ? parsed : null
  }

  // Require a full year, because JavaScript guesses the century of "03/01/15"
  const date = parseLocalDate(cleaned)
  const hasGregorianYear =
    /\b(1[7-9]|[2-9]\d)\d{2}\b/.test(cleaned) &&
    date.getFullYear() >= FIRST_GREGORIAN_YEAR
  return hasGregorianYear ? dateToDay(date, 'jalali') : null
}

/**
 * Parse a string written in dateFormat. The time can be missing, as in the text
 * of onChange without withTime, or be added to a format that has none.
 */
function parseFormattedString(value: string, dateFormat: string): Day | null {
  const withoutSeconds = value.replace(/(\d:\d{2}):\d{2}(\.\d+)?/, '$1')
  const readDate = (dateOnly: string) =>
    parseDateWithFormat(value, dateOnly) ??
    parseDateWithFormat(withoutSeconds, `${dateOnly} HH:mm`) ??
    parseDateWithFormat(withoutSeconds, `${dateOnly} hh:mm A`)

  return (
    parseDateWithFormat(value, dateFormat) ??
    readDate(removeTimeFormat(dateFormat)) ??
    readDate(removeTimeTokens(dateFormat))
  )
}

/**
 * Check for strings like "05/12/2026", where the first number can be the day or
 * the month
 */
function isOrderUnclear(value: string): boolean {
  return /^\D*\d{1,2}[^\da-z:]+\d{1,2}(?![\d:])/i.test(value)
}

/**
 * Validate a day parsed with dateFormat, and convert it when a Jalali calendar
 * got a Gregorian year. Like other date strings, it starts at 00:00.
 */
function resolveFormattedDay(
  parsed: Day,
  calendarSystem: CalendarLocale
): Day | null {
  const day: Day = { hour: 0, minute: 0, ...parsed }
  const isGregorian =
    calendarSystem === 'gregorian' || day.year >= FIRST_GREGORIAN_YEAR
  if (!isValidDay(day, isGregorian ? 'gregorian' : 'jalali')) return null
  return isGregorian && calendarSystem === 'jalali'
    ? gregorianToJalali(day)
    : day
}

/**
 * Check if a date string has a time. Parsed strings without one start at 00:00,
 * so the parsed day can't tell.
 */
function hasTimeText(
  value: string,
  dateFormat?: string,
  amPmLabels?: AmPmLabels
): boolean {
  const text = toEnglishNumeral(value.trim())
  const formatted = dateFormat
    ? parseFormattedString(
        amPmLabels ? toEnglishAmPm(text, amPmLabels) : text,
        dateFormat
      )
    : null
  return formatted ? formatted.hour !== undefined : /\d:\d{2}/.test(text)
}

/**
 * Convert a JavaScript date to a day. Dates before the first year of the
 * calendar have no day, such as the empty date of .NET (year 1) in Jalali.
 */
function checkConvertedDate(
  value: Date | number,
  date: Date,
  calendarSystem: CalendarLocale,
  fieldName: string
): { value: Day | null; error: CalendarError | null } {
  const day = dateToDay(date, calendarSystem)
  if (isValidDay(day, calendarSystem)) return { value: day, error: null }

  const error: CalendarError = {
    type: 'normalization',
    field: fieldName,
    value,
    message: `Invalid date: it is before the first year of the ${calendarSystem} calendar`
  }
  if (isDevelopment) {
    console.warn(`[react-calendar-datetime-picker] ${error.message}`, value)
  }
  return { value: null, error }
}

/**
 * Normalize a single day object
 * Ensures all required fields are present and valid
 * Supports: Day objects, Date objects, date strings, and timestamps (numbers)
 * Returns result with value and errors
 */
function normalizeDayWithErrors(
  day: unknown,
  calendarSystem: CalendarLocale,
  fieldName: string = 'date',
  dateFormat?: string,
  amPmLabels?: AmPmLabels
): { value: Day | null; error: CalendarError | null } {
  if (isEmptyInput(day)) {
    return { value: null, error: null }
  }

  // Handle Day objects (already in the correct format)
  if (isDayObject(day)) {
    // Validate day object
    if (isValidDay(day, calendarSystem)) {
      return {
        value: {
          year: day.year,
          month: day.month,
          day: day.day,
          hour: day.hour,
          minute: day.minute
        },
        error: null
      }
    } else {
      const error: CalendarError = {
        type: 'normalization',
        field: fieldName,
        value: day,
        message: `Invalid day object: date is invalid for the given locale`
      }
      if (isDevelopment) {
        console.warn(`[react-calendar-datetime-picker] ${error.message}`, day)
      }
      return { value: null, error }
    }
  }

  // Handle Date objects
  if (day instanceof Date) {
    if (isNaN(day.getTime())) {
      const error: CalendarError = {
        type: 'normalization',
        field: fieldName,
        value: day,
        message: `Invalid Date object: date is invalid`
      }
      if (isDevelopment) {
        console.warn(`[react-calendar-datetime-picker] ${error.message}`, day)
      }
      return { value: null, error }
    }
    return checkConvertedDate(day, day, calendarSystem, fieldName)
  }

  // Handle numbers (timestamps)
  if (typeof day === 'number') {
    const date = new Date(day)
    if (isNaN(date.getTime())) {
      const error: CalendarError = {
        type: 'normalization',
        field: fieldName,
        value: day,
        message: `Invalid timestamp: ${day} cannot be converted to a valid date`
      }
      if (isDevelopment) {
        console.warn(`[react-calendar-datetime-picker] ${error.message}`)
      }
      return { value: null, error }
    }
    return checkConvertedDate(day, date, calendarSystem, fieldName)
  }

  // Handle strings (date strings like "2024/12/25", "2024-12-25", ISO strings, etc.)
  if (typeof day === 'string') {
    // A string in the display format is read that way: 05/12/2026 is December 5
    // with DD/MM/YYYY, but JavaScript reads it as May 12
    const text = toEnglishNumeral(day.trim())
    const formatted = dateFormat
      ? parseFormattedString(
          amPmLabels ? toEnglishAmPm(text, amPmLabels) : text,
          dateFormat
        )
      : null
    let parsed: Day | null
    if (formatted) {
      parsed = resolveFormattedDay(formatted, calendarSystem)
    } else if (dateFormat && isOrderUnclear(text)) {
      // Guessing the order could select a different day than the one shown
      parsed = null
    } else if (calendarSystem === 'jalali') {
      parsed = parseJalaliString(text)
    } else {
      // First try to parse as Date (handles ISO strings like "2024-12-25T00:00:00Z")
      // Fall back to simple date string parsing (handles "2024/12/25", "2024-12-25", etc.)
      const date = parseLocalDate(text)
      parsed = isNaN(date.getTime())
        ? parseDateString(text, calendarSystem)
        : dateToDay(date, calendarSystem)
    }
    if (parsed && isValidDay(parsed, calendarSystem)) {
      return { value: parsed, error: null }
    }

    const error: CalendarError = {
      type: 'normalization',
      field: fieldName,
      value: day,
      message: `Invalid date string: "${day}" cannot be parsed as a date`
    }
    if (isDevelopment) {
      console.warn(`[react-calendar-datetime-picker] ${error.message}`)
    }
    return { value: null, error }
  }

  const error: CalendarError = {
    type: 'normalization',
    field: fieldName,
    value: day,
    message: `Unsupported date format: expected Day object, Date, string, or number, got ${typeof day}`
  }
  if (isDevelopment) {
    console.warn(`[react-calendar-datetime-picker] ${error.message}`, day)
  }
  return { value: null, error }
}

/**
 * Extend a part of a week to the full week that has most of its days, and keep
 * the times. 7 days stay the same, because the app can use another weekStart.
 */
function completeWeek(
  { from, to }: Week,
  days: number,
  calendarSystem: CalendarLocale,
  weekStart?: number
): Week {
  if (days === 7) return { from, to }

  const middle = addDays(from, Math.floor((days - 1) / 2), calendarSystem)
  const week = getWeekBounds(middle, calendarSystem, weekStart)
  const { year, month, day } = week.to
  return {
    from: {
      ...from,
      year: week.from.year,
      month: week.from.month,
      day: week.from.day
    },
    to: { ...to, year, month, day }
  }
}

/**
 * Check if a range ends before it starts. The times only count withTime: without
 * it, a range includes its whole last day.
 */
function isRangeReversed(
  from: Day,
  to: Day,
  calendarSystem: CalendarLocale,
  withTime: boolean
): boolean {
  const toMinutes = (day: Day) => (day.hour ?? 0) * 60 + (day.minute ?? 0)
  const order = compareDays(from, to, calendarSystem)
  return (
    order > 0 || (withTime && order === 0 && toMinutes(from) > toMinutes(to))
  )
}

/**
 * Normalize initial value based on calendar type with error information
 * @param withTime - Whether the times of a range or week count
 */
export function normalizeInitValueWithErrors(
  value: unknown,
  calendarSystem: CalendarLocale,
  type: CalendarType,
  fieldName: string = 'initValue',
  weekStart?: number,
  dateFormat?: string,
  amPmLabels?: AmPmLabels,
  withTime = false
): { value: Day | Range | Multi | Week | null; errors: CalendarError[] } {
  const errors: CalendarError[] = []
  const normalizeDay = (day: unknown, field: string, isEnd = false) => {
    const result = normalizeDayWithErrors(
      day,
      calendarSystem,
      field,
      dateFormat,
      amPmLabels
    )
    // A day without a time starts at 00:00, or ends at 23:59 to include the whole
    // last day. The time of multiple dates can't be selected.
    if (result.value && withTime && type !== 'multi') {
      const isDateOnly =
        typeof day === 'string' && !hasTimeText(day, dateFormat, amPmLabels)
      const { year, month, day: dayOfMonth } = result.value
      result.value = resolveTime(
        isDateOnly ? { year, month, day: dayOfMonth } : result.value,
        withTime,
        null,
        isEnd ? END_TIME : START_TIME
      )
    }
    return result
  }
  const toRange = (from: Day, to: Day | null, compareTimes: boolean) => {
    if (!to || !isRangeReversed(from, to, calendarSystem, compareTimes)) {
      return { value: { from, to }, errors }
    }
    const format = (day: Day) =>
      formatDateForInput(day, 'latin', 'single', compareTimes)
    errors.push({
      type: 'validation',
      field: fieldName,
      value,
      message: `Invalid range: from (${format(from)}) is after to (${format(to)})`
    })
    return { value: null, errors }
  }

  if (isEmptyInput(value)) {
    return { value: null, errors }
  }

  // Handle single date
  if (type === 'single') {
    const result = normalizeDay(value, fieldName)
    if (result.error) {
      errors.push(result.error)
    }
    return { value: result.value, errors }
  }

  // Handle range
  if (type === 'range') {
    if (isRangeInput(value)) {
      const fromResult = normalizeDay(value.from, `${fieldName}.from`)
      const toResult = normalizeDay(value.to, `${fieldName}.to`, true)

      if (fromResult.error) errors.push(fromResult.error)
      if (toResult.error) errors.push(toResult.error)

      // `to` is null while only the start of a range is picked
      if (fromResult.value && !toResult.error) {
        return toRange(fromResult.value, toResult.value, withTime)
      }
    } else {
      const error: CalendarError = {
        type: 'normalization',
        field: fieldName,
        value,
        message: `Invalid range format: expected object with 'from' and 'to' properties`
      }
      if (isDevelopment) {
        console.warn(`[react-calendar-datetime-picker] ${error.message}`, value)
      }
      errors.push(error)
    }
    return { value: null, errors }
  }

  // Handle week (similar to range but always a full week)
  if (type === 'week') {
    // Week can accept a single date (which will be converted to week bounds) or a week object
    if (isRangeInput(value) && !isEmptyInput(value.to)) {
      const fromResult = normalizeDay(value.from, `${fieldName}.from`)
      const toResult = normalizeDay(value.to, `${fieldName}.to`, true)

      if (fromResult.error) errors.push(fromResult.error)
      if (toResult.error) errors.push(toResult.error)

      if (fromResult.value && toResult.value) {
        const week = { from: fromResult.value, to: toResult.value }
        const days = getDifferenceInDays(week.to, week.from, calendarSystem) + 1
        if (days > 7) {
          errors.push({
            type: 'validation',
            field: fieldName,
            value,
            message: `Invalid week: ${dayToString(week.from)} to ${dayToString(week.to)} is ${days} days`
          })
          return { value: null, errors }
        }
        // Only the days count, because a part of a week becomes a full week
        const range = toRange(week.from, week.to, false)
        return range.value
          ? {
              value: completeWeek(week, days, calendarSystem, weekStart),
              errors
            }
          : range
      }
    } else {
      // Single date - convert to week bounds
      const dayResult = normalizeDay(value, fieldName)
      if (dayResult.error) {
        errors.push(dayResult.error)
        return { value: null, errors }
      }
      if (dayResult.value) {
        const { from, to } = getWeekBounds(
          dayResult.value,
          calendarSystem,
          weekStart
        )
        // The date only tells which week it is, so include all of its last day
        return {
          value: withTime
            ? { from: startOfDay(from), to: endOfDay(to) }
            : { from, to },
          errors
        }
      }
    }
    return { value: null, errors }
  }

  // Handle multi
  if (type === 'multi') {
    if (Array.isArray(value)) {
      const normalized: Day[] = []
      value.forEach((day: unknown, index) => {
        const result = normalizeDay(day, `${fieldName}[${index}]`)
        if (result.error) {
          errors.push(result.error)
        } else if (result.value) {
          normalized.push(result.value)
        }
      })
      // Empty after the last selected day is removed
      return { value: normalized.length > 0 ? normalized : null, errors }
    } else {
      const error: CalendarError = {
        type: 'normalization',
        field: fieldName,
        value,
        message: `Invalid multi format: expected array of date objects`
      }
      if (isDevelopment) {
        console.warn(`[react-calendar-datetime-picker] ${error.message}`, value)
      }
      errors.push(error)
    }
    return { value: null, errors }
  }

  return { value: null, errors }
}

/**
 * Normalize initial value based on calendar type (backward compatible)
 * @deprecated Use normalizeInitValueWithErrors for error information
 */
export function normalizeInitValue(
  value: unknown,
  calendarSystem: CalendarLocale,
  type: CalendarType
): Day | Range | Multi | Week | null {
  return normalizeInitValueWithErrors(value, calendarSystem, type).value
}

/**
 * Extract month from a value for display purposes
 */
export function extractMonthFromValue(
  value: Day | Range | Multi | Week | null
): Day | null {
  if (!value) return null

  if (isDayObject(value)) {
    return { year: value.year, month: value.month, day: 1 }
  }

  if ('from' in value) {
    return { year: value.from.year, month: value.from.month, day: 1 }
  }

  if (Array.isArray(value) && value.length > 0) {
    const firstDay = value[0]
    return { year: firstDay.year, month: firstDay.month, day: 1 }
  }

  return null
}
