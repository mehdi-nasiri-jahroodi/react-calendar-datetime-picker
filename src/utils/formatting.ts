/**
 * Date formatting utilities for display in input fields
 */

import type {
  Day,
  Range,
  Multi,
  Week,
  CalendarLocale,
  CalendarType
} from '../types'
import type { ValidationResult } from '../types/calendar'
import { validateDay } from './validation'
import { getYearRange } from './calendar-grid'

// --- Constants & Helpers ---

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹']
const PERSIAN_TO_ENGLISH: Record<string, string> = {
  '۰': '0',
  '۱': '1',
  '۲': '2',
  '۳': '3',
  '۴': '4',
  '۵': '5',
  '۶': '6',
  '۷': '7',
  '۸': '8',
  '۹': '9'
}

/**
 * Detect time format from dateFormat string
 * Returns '12' if format contains 'hh' (12-hour), '24' if format contains 'HH' (24-hour), or '24' as default
 */
export function detectTimeFormatFromDateFormat(
  dateFormat?: string
): '12' | '24' {
  if (!dateFormat) {
    return '24' // Default to 24-hour format
  }
  // Check for 12-hour format token (lowercase hh)
  if (dateFormat.includes('hh')) {
    return '12'
  }
  // Check for 24-hour format token (uppercase HH)
  if (dateFormat.includes('HH')) {
    return '24'
  }
  // Default to 24-hour format if no time tokens are present
  return '24'
}

/**
 * Convert a number to Persian numerals
 */
export function toPersianNumeral(num: number | string): string {
  return num.toString().replace(/\d/g, (d) => PERSIAN_DIGITS[parseInt(d, 10)])
}

/**
 * Convert Persian numerals in a string to English numerals
 */
export function toEnglishNumeral(str: string): string {
  return str.replace(/[۰-۹]/g, (char) => PERSIAN_TO_ENGLISH[char] || char)
}

/**
 * Format a number according to the specified number system
 */
export function formatNumber(
  num: number | string,
  numberSystem: 'latin' | 'persian'
): string {
  if (numberSystem === 'persian') {
    return toPersianNumeral(num)
  }
  return num.toString()
}

/** Texts for AM and PM in the language of the calendar */
export interface AmPmLabels {
  am: string
  pm: string
}

const getDefaultAmPm = (numberSystem: 'latin' | 'persian'): AmPmLabels =>
  numberSystem === 'persian' ? { am: 'ق.ظ', pm: 'ب.ظ' } : { am: 'AM', pm: 'PM' }

const TIME_TOKENS = ['HH', 'hh', 'mm', 'A', 'a']

/**
 * Split a format string into tokens and normal text
 * Lowercase and single letter tokens are also parts of words, such as the "a"
 * in "Date", so they only count when no other text is attached to them. A
 * single h or m is allowed for formats like "HHhmm" (14h30).
 */
function splitDateFormat(format: string): { text: string; isToken: boolean }[] {
  return format
    .split(/(YYYY|MM|DD|HH|[a-zA-Z]+?(?=YYYY|MM|DD|HH|[^a-zA-Z]|$))/)
    .flatMap((part) => {
      if (/^(YYYY|MM|DD|HH)$/.test(part)) return { text: part, isToken: true }
      if (!/^([Aa]|[Aa]?h??((hh|mm)[hm]??)+[Aa]?)$/.test(part)) {
        return { text: part, isToken: false }
      }
      return part
        .split(/(hh|mm|A|a)/)
        .map((text) => ({ text, isToken: TIME_TOKENS.includes(text) }))
    })
    .filter(({ text }) => text)
}

/**
 * Remove only the time from a format string, and keep the separators around it
 * Example: "DD/MM/YYYY, HH:mm" becomes "DD/MM/YYYY,"
 *
 * To read text such as "09/05/2026, 14:05:00". To show dates, use
 * removeTimeFormat.
 */
export function removeTimeTokens(format: string): string {
  const parts = splitDateFormat(format)
  const isTime = (index: number) =>
    !!parts[index]?.isToken && TIME_TOKENS.includes(parts[index].text)

  return parts
    .filter(
      (_part, index) =>
        !isTime(index) && !(isTime(index - 1) && isTime(index + 1))
    )
    .map(({ text }) => text)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Text that stays between two date tokens, or at the start or end of a format,
 * when the time in it is removed
 */
function getTextWithoutTime(
  before: string,
  after: string,
  hasDateBefore: boolean,
  hasDateAfter: boolean
): string {
  // Brackets around the time go away, brackets around everything stay
  const opened = before.match(/[([{]/g) ?? []
  const closed = after.match(/[)\]}]/g) ?? []

  if (!hasDateBefore) {
    if (!hasDateAfter) return ''
    const openedByDate = after.match(/[([{]+$/)?.[0] ?? ''
    return opened.slice(closed.length).join('') + openedByDate
  }

  // Text attached to the date belongs to it, such as the 일 in "DD일 HH:mm", but
  // not separators, such as a comma or the T of ISO dates
  const attached = /^[T.]$/.test(before)
    ? ''
    : before.split(/\s/)[0].replace(/[^\p{L}\p{M}\p{N})\]}.]+$/u, '')
  if (!hasDateAfter) return attached + closed.slice(opened.length).join('')

  return opened.reduce((text) => text.replace(/[)\]}]/, ''), attached + after)
}

/**
 * Remove the time from a format string, with the separators around it
 * Example: "DD/MM/YYYY, HH:mm" becomes "DD/MM/YYYY"
 */
export function removeTimeFormat(format: string): string {
  let result = ''
  let hasDate = false
  // Text since the last date token. `after` is null until there is a time.
  let before = ''
  let after: string | null = null

  const addText = (hasDateAfter: boolean) => {
    result +=
      after === null
        ? before
        : getTextWithoutTime(before, after, hasDate, hasDateAfter)
    before = ''
    after = null
  }

  for (const { text, isToken } of splitDateFormat(format)) {
    if (!isToken) {
      if (after === null) before += text
      else after += text
    } else if (TIME_TOKENS.includes(text)) {
      after = ''
    } else {
      addText(true)
      result += text
      hasDate = true
    }
  }
  addText(false)

  return result.replace(/\s+/g, ' ').trim()
}

/**
 * Format a date according to a custom format string
 * Supports tokens:
 * - Date: YYYY (year), MM (month), DD (day)
 * - Time: HH (24-hour), hh (12-hour), mm (minutes), A (AM/PM), a (am/pm)
 * Supports custom separators and order
 * Examples: "DD/MM/YYYY", "MM-DD-YYYY HH:mm", "YYYY년 MM월 DD일 hh:mm A"
 * The format string itself determines whether to use 12-hour (hh) or 24-hour (HH) format
 * Time tokens are only rendered if showTime is true AND the day has time values
 */
function formatDateWithCustomFormat(
  day: Day,
  format: string,
  numberSystem: 'latin' | 'persian',
  showTime = false,
  amPmLabels = getDefaultAmPm(numberSystem)
): string {
  const { year, month, day: dayNum, hour, minute } = day
  const pad = (value: number) => value.toString().padStart(2, '0')

  const tokens: Record<string, string> = {
    YYYY: year.toString(),
    MM: pad(month),
    DD: pad(dayNum)
  }
  const hasTime = showTime && hour !== undefined && minute !== undefined
  if (hasTime) {
    tokens.HH = pad(hour)
    tokens.hh = pad(hour % 12 || 12)
    tokens.mm = pad(minute)
    tokens.A = hour >= 12 ? amPmLabels.pm : amPmLabels.am
    tokens.a = tokens.A.toLowerCase()
  }

  const formatted = splitDateFormat(hasTime ? format : removeTimeFormat(format))
    .map(({ text, isToken }) => (isToken ? tokens[text] : text))
    .join('')

  return numberSystem === 'persian' ? toPersianNumeral(formatted) : formatted
}

/**
 * Format a single day for display
 */
function formatDay(
  day: Day,
  numberSystem: 'latin' | 'persian',
  showTime = false,
  dateFormat?: string,
  amPmLabels?: AmPmLabels
): string {
  let formatted: string

  if (dateFormat) {
    // Use custom format (includes time if format string contains time tokens and showTime is true)
    formatted = formatDateWithCustomFormat(
      day,
      dateFormat,
      numberSystem,
      showTime,
      amPmLabels
    )
  } else {
    // Default format: YYYY/MM/DD
    const { year, month, day: dayNum, hour, minute } = day
    const YYYY = year.toString()
    const MM = month.toString().padStart(2, '0')
    const DD = dayNum.toString().padStart(2, '0')

    formatted = `${YYYY}/${MM}/${DD}`

    // Append time if showTime is true and time is available (defaults to 24-hour format)
    if (showTime && hour !== undefined && minute !== undefined) {
      const HH = hour.toString().padStart(2, '0')
      const mm = minute.toString().padStart(2, '0')
      formatted += ` ${HH}:${mm}`
    }

    // Convert to Persian numerals if number system is 'persian'
    if (numberSystem === 'persian') {
      formatted = toPersianNumeral(formatted)
    }
  }

  return formatted
}

/**
 * Format a date value for input display based on type
 */
export function formatDateForInput(
  value: Day | Range | Multi | Week | null,
  numberSystem: 'latin' | 'persian',
  type: CalendarType,
  showTime = false,
  fromLabel = 'from',
  toLabel = 'to',
  dateFormat?: string,
  weekLabel = numberSystem === 'persian' ? 'هفته' : 'Week',
  amPmLabels?: AmPmLabels
): string {
  if (!value) return ''

  // Helper to keep code DRY
  const fmt = (d: Day) =>
    formatDay(d, numberSystem, showTime, dateFormat, amPmLabels)

  if (type === 'single' && 'year' in value) {
    return fmt(value as Day)
  }

  if (type === 'range' && 'from' in value && 'to' in value) {
    const range = value as Range
    const fromStr = fmt(range.from)
    // Handle case where to is null (when selecting start date)
    if (!range.to) {
      return `${fromLabel} ${fromStr}`
    }
    const toStr = fmt(range.to)
    return `${fromLabel} ${fromStr} ${toLabel} ${toStr}`
  }

  if (type === 'week' && 'from' in value && 'to' in value) {
    const week = value as Week
    const fromStr = fmt(week.from)
    const toStr = fmt(week.to)
    return `${weekLabel}: ${fromStr} - ${toStr}`
  }

  if (type === 'multi' && Array.isArray(value)) {
    const multi = value as Multi
    if (multi.length === 0) return ''
    if (multi.length === 1) {
      return fmt(multi[0])
    }
    // Return comma-separated list of formatted dates
    return multi.map(fmt).join(',')
  }

  return ''
}

/**
 * Format a value for onChange callback output
 * Returns null if value is null, otherwise returns formatted string
 */
export function formatValueToString(
  value: Day | Range | Multi | Week | null,
  type: CalendarType,
  numberSystem: 'latin' | 'persian',
  withTime: boolean,
  dateFormat?: string,
  fromLabel = 'from',
  toLabel = 'to',
  weekLabel?: string,
  amPmLabels?: AmPmLabels
): string | null {
  if (value === null) {
    return null
  }

  const formatted = formatDateForInput(
    value,
    numberSystem,
    type,
    withTime,
    fromLabel,
    toLabel,
    dateFormat,
    weekLabel,
    amPmLabels
  )

  return formatted || null
}

/**
 * Convert Day to string format
 */
export function dayToString(day: Day, divider = '/'): string {
  const { year, month, day: dayNum } = day
  return [
    year,
    month.toString().padStart(2, '0'),
    dayNum.toString().padStart(2, '0')
  ].join(divider)
}

// --- Parsing Logic ---

/**
 * Helper to parse simple formats (YYYY/MM/DD, YYYY-MM-DD, etc.)
 */
function parseSimpleDate(dateStr: string): Day | null {
  const match = dateStr.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/)
  if (!match) return null

  return {
    year: parseInt(match[1], 10),
    month: parseInt(match[2], 10),
    day: parseInt(match[3], 10)
  }
}

/**
 * Helper to escape Regex special characters
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Replace translated AM and PM with the English ones, to parse a text that was
 * formatted in the language of the calendar
 */
export function toEnglishAmPm(text: string, { am, pm }: AmPmLabels): string {
  const replace = (value: string, label: string, english: string) =>
    label
      ? value.replace(new RegExp(escapeRegExp(label), 'gi'), english)
      : value
  return replace(replace(text, am, 'AM'), pm, 'PM')
}

const TOKEN_PATTERNS: Record<string, string> = {
  YYYY: '(?<year>\\d{4})',
  MM: '(?<month>\\d{1,2})',
  DD: '(?<day>\\d{1,2})',
  HH: '(?<hour24>\\d{1,2})',
  hh: '(?<hour12>\\d{1,2})',
  mm: '(?<minute>\\d{1,2})',
  A: '(?<ampmUpper>AM|PM)',
  a: '(?<ampmLower>am|pm)'
}

/**
 * Convert Persian numerals and AM/PM to English
 */
function cleanDateString(dateString: string): string {
  // In both calendars, because the language decides the numerals
  return toEnglishNumeral(dateString.trim())
    .replace(/ب\.ظ/g, 'PM')
    .replace(/ق\.ظ/g, 'AM')
    .replace(/بظ/g, 'PM')
    .replace(/قظ/g, 'AM')
}

/**
 * Parse a date string that is written exactly in the given format
 * Returns null if it is not. The date itself is not validated.
 */
export function parseDateWithFormat(
  dateString: string,
  dateFormat: string
): Day | null {
  const cleaned = cleanDateString(dateString)
  const regexStr = splitDateFormat(dateFormat.trim())
    .map(({ text, isToken }) =>
      isToken ? TOKEN_PATTERNS[text] : escapeRegExp(text)
    )
    .join('')

  let match: RegExpMatchArray | null
  try {
    match = cleaned.match(new RegExp(`^${regexStr}$`, 'i'))
  } catch {
    // A format with the same token twice can be displayed, but not parsed
    return null
  }

  if (match && match.groups) {
    const year = parseInt(match.groups.year, 10)
    const month = parseInt(match.groups.month, 10)
    const day = parseInt(match.groups.day, 10)

    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      const result: Day = { year, month, day }

      let hour: number | undefined
      let minute: number | undefined

      // Handle 24-hour format
      if (match.groups.hour24 !== undefined) {
        hour = parseInt(match.groups.hour24, 10)
        // Default minute to 0 if only hour is provided
        minute =
          match.groups.minute !== undefined
            ? parseInt(match.groups.minute, 10)
            : 0
      }
      // Handle 12-hour format
      else if (match.groups.hour12 !== undefined) {
        const hour12 = parseInt(match.groups.hour12, 10)
        const ampm =
          match.groups.ampmUpper?.toUpperCase() ||
          match.groups.ampmLower?.toUpperCase() ||
          ''

        if (hour12 === 12) {
          hour = ampm === 'PM' ? 12 : 0
        } else {
          hour = ampm === 'PM' ? hour12 + 12 : hour12
        }

        // Default minute to 0
        minute =
          match.groups.minute !== undefined
            ? parseInt(match.groups.minute, 10)
            : 0
      }

      if (hour !== undefined && minute !== undefined) {
        result.hour = hour
        result.minute = minute
      }

      return result
    }
  }

  return null
}

/**
 * Parse a date string to Day object
 * Supports formats: YYYY/MM/DD, YYYY-MM-DD, etc.
 * If dateFormat is provided, parses according to the format pattern (e.g., "DD/MM/YYYY", "MM-DD-YYYY")
 * Persian numerals work in both calendars
 */
export function parseDateString(
  dateString: string,
  _calendarSystem: CalendarLocale,
  dateFormat?: string
): Day | null {
  if (dateFormat) {
    const parsed = parseDateWithFormat(dateString, dateFormat)
    if (parsed) return parsed
  }

  // Fallback if no format provided or the string doesn't match it
  return parseSimpleDate(cleanDateString(dateString))
}

/**
 * Parse and validate a date string in one step
 * Combines parseDateString and validateDay for convenience
 * Also validates that the year is within the calendar's year range
 * @param dateString - Date string to parse (e.g., "2024/12/25", "2024-12-25", "25/12/2024")
 * @param calendarSystem - Calendar system ('gregorian' or 'jalali')
 * @param dateFormat - Optional format pattern (e.g., "DD/MM/YYYY", "MM-DD-YYYY"). If provided, parses according to this format.
 * @returns ValidationResult with parsed and validated Day object, or error if parsing/validation fails
 */
export function parseAndValidateDate(
  dateString: string,
  calendarSystem: CalendarLocale,
  dateFormat?: string
): ValidationResult<Day> {
  // Parse the date string
  const parsed = parseDateString(dateString, calendarSystem, dateFormat)

  if (!parsed) {
    return {
      success: false,
      error: {
        code: 'PARSE_ERROR',
        message: `Could not parse date string: "${dateString}"`,
        details: { dateString, calendarSystem }
      }
    }
  }

  // Check if year is within the calendar's year range
  const yearRangeArr = getYearRange(parsed.year, 12, calendarSystem)
  // Optimization: Find min/max without iterating whole array if possible,
  // but using spread for compatibility with existing getYearRange return type
  const minYear = Math.min(...yearRangeArr)
  const maxYear = Math.max(...yearRangeArr)

  if (parsed.year < minYear || parsed.year > maxYear) {
    return {
      success: false,
      error: {
        code: 'YEAR_OUT_OF_RANGE',
        message: `Year ${parsed.year} is not in the range of calendar`,
        details: {
          year: parsed.year,
          calendarSystem,
          yearRange: { min: minYear, max: maxYear }
        }
      }
    }
  }

  // Validate the parsed date
  return validateDay(parsed, calendarSystem)
}
