/**
 * Time manipulation helpers
 */

import type { Day, CalendarLocale } from '../../../types'
import { isSameDay } from '../../../utils/date-comparison'

/** Hour and minute of a day */
export type TimeOfDay = Pick<Day, 'hour' | 'minute'>

/**
 * Get only the time of a day, or null if it has none. An hour without a minute
 * is a full hour. JSON from an API can have null instead of undefined.
 */
export function getTime(
  day: TimeOfDay | null | undefined
): Required<TimeOfDay> | null {
  return day?.hour == null ? null : { hour: day.hour, minute: day.minute ?? 0 }
}

/** Times of a picked day when the user has not selected a time */
export const START_TIME = { hour: 0, minute: 0 }
export const END_TIME = { hour: 23, minute: 59 }

/**
 * Give a newly picked day a time if withTime is enabled and it has none.
 * Keeps the time of the previous selection, or uses the fallback.
 */
export function resolveTime(
  day: Day,
  withTime: boolean,
  previous?: TimeOfDay | null,
  fallback: Required<TimeOfDay> = START_TIME
): Day {
  if (!withTime) return day
  return { ...day, ...(getTime(day) ?? getTime(previous) ?? fallback) }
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
 * Give a range without times full days: from 00:00 to 23:59
 */
export function addFullDayTimes(
  { from, to }: { from: Day; to: Day | null },
  withTime: boolean
): { from: Day; to: Day | null } {
  return {
    from: resolveTime(from, withTime),
    to: to && resolveTime(to, withTime, null, END_TIME)
  }
}
