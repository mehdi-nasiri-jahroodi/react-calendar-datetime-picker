/**
 * Time manipulation helpers
 */

import type { Day, CalendarLocale } from '../../../types'
import { isSameDay } from '../../../utils/date-comparison'

/** Hour and minute of a day */
export type TimeOfDay = Pick<Day, 'hour' | 'minute'>

const hasTime = (
  time: TimeOfDay | null | undefined
): time is Required<TimeOfDay> =>
  time?.hour !== undefined && time.minute !== undefined

/**
 * Get only the time of a day, or null if it has none
 */
export function getTime(day: Day | null | undefined): TimeOfDay | null {
  return hasTime(day) ? { hour: day.hour, minute: day.minute } : null
}

/**
 * Give a newly picked day a time if withTime is enabled and it has none.
 * Keeps the time of the previous selection, or falls back to the system time.
 */
export function resolveTime(
  day: Day,
  withTime: boolean,
  previous: TimeOfDay | null | undefined
): Day {
  if (withTime && !hasTime(day) && hasTime(previous)) {
    return { ...day, hour: previous.hour, minute: previous.minute }
  }
  return addSystemTimeIfNeeded(day, withTime)
}

const toMinutes = (day: Day) => (day.hour ?? 0) * 60 + (day.minute ?? 0)

/**
 * Keep the end of a same-day range from being earlier than its start
 */
export function limitEndTime(
  from: Day,
  to: Day,
  calendarSystem: CalendarLocale
): Day {
  return isSameDay(from, to, calendarSystem) && toMinutes(to) < toMinutes(from)
    ? { ...to, hour: from.hour, minute: from.minute }
    : to
}

/**
 * Add system time to a day if withTime is enabled and time is missing
 */
export function addSystemTimeIfNeeded(day: Day, withTime: boolean): Day {
  if (withTime && (day.hour === undefined || day.minute === undefined)) {
    const now = new Date()
    return {
      ...day,
      hour: now.getHours(),
      minute: now.getMinutes()
    }
  }
  return day
}

/**
 * Add system time to both from and to in a range if needed
 */
export function addSystemTimeToRange(
  range: { from: Day; to: Day | null },
  withTime: boolean
): { from: Day; to: Day | null } {
  return {
    from: addSystemTimeIfNeeded(range.from, withTime),
    to: range.to ? addSystemTimeIfNeeded(range.to, withTime) : null
  }
}
