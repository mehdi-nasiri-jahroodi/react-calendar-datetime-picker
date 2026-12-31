/**
 * Display month resolution helper
 * Extracts display month logic into one helper
 */

import type { Day, Range, Multi, Week, CalendarLocale } from '../../../types'
import { extractMonthFromValue } from '../../../utils/normalize'
import { isAfter, isBefore, isSameMonth } from '../../../utils/date-comparison'
import { getToday } from '../../../utils/date-conversion'
import { getMonthsToDisplay } from '../../../utils/calendar-grid'

/**
 * Get the day to open the calendar on without a selection: today, or the
 * closest limit when today is outside the limits
 */
export function getStartDay(
  calendarSystem: CalendarLocale,
  { minDate, maxDate }: { minDate?: Day; maxDate?: Day }
): Day {
  const today = getToday(calendarSystem)
  if (minDate && isBefore(today, minDate, calendarSystem)) return minDate
  if (maxDate && isAfter(today, maxDate, calendarSystem)) return maxDate
  return today
}

/**
 * Check if a selected day is in one of the displayed months. For a range, the
 * days between its start and end count too.
 */
export function isValueVisible(
  value: Day | Range | Multi | Week | null,
  displayMonth: Day,
  numberOfMonths: number,
  calendarSystem: CalendarLocale
): boolean {
  if (!value) return false
  const toMonths = ({ year, month }: Day) => year * 12 + month
  const months = getMonthsToDisplay(
    displayMonth,
    numberOfMonths,
    calendarSystem
  ).map(toMonths)
  const isVisible = (from: Day, to: Day) =>
    months.some((month) => month >= toMonths(from) && month <= toMonths(to))

  if (Array.isArray(value)) return value.some((day) => isVisible(day, day))
  if ('from' in value) return isVisible(value.from, value.to ?? value.from)
  return isVisible(value, value)
}

/**
 * Resolve the display month based on the new value and current state
 */
export function resolveDisplayMonth(
  prevDisplay: Day,
  newValue: Day | Range | Multi | Week | null,
  numberOfMonths: number,
  calendarSystem: CalendarLocale,
  type: 'single' | 'range' | 'multi' | 'week',
  currentRange?: Range | null
): Day {
  const monthFromValue = extractMonthFromValue(newValue)
  if (!monthFromValue) return prevDisplay

  // For range type, only navigate if starting a new range
  if (type === 'range') {
    if (currentRange && currentRange.from && !currentRange.to) {
      // Keep current displayMonth when selecting end date
      return prevDisplay
    }
  }

  // A week can start in one month and end in the next. Stay on the displayed
  // month when the week is partly in it.
  if (type === 'week' && newValue && 'to' in newValue && newValue.to) {
    const { to } = newValue
    const isEndVisible = getMonthsToDisplay(
      prevDisplay,
      numberOfMonths,
      calendarSystem
    ).some((month) => isSameMonth(month, to))
    if (isEndVisible) return prevDisplay
  }

  // Check if the month is already visible in multi-month view
  if (numberOfMonths > 1) {
    const visibleMonths = getMonthsToDisplay(
      prevDisplay,
      numberOfMonths,
      calendarSystem
    )
    const isMonthVisible = visibleMonths.some(
      (m) => m.year === monthFromValue.year && m.month === monthFromValue.month
    )
    if (isMonthVisible) {
      // Keep current displayMonth if the selected month is already visible
      return prevDisplay
    }
  }

  return monthFromValue
}
