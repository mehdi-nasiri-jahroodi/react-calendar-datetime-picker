/**
 * Week selection reducer
 * Handles SELECT_WEEK action
 */

import type {
  CalendarState,
  CalendarAction,
  ReducerContext,
  ReducerResult
} from '../types'
import type { Week } from '../../../types'
import { getWeekBounds } from '../../../utils/calendar-grid'
import { endOfDay } from '../../../utils/date-comparison'
import { getTime } from '../helpers/time'
import { resolveDisplayMonth } from '../helpers/resolveDisplayMonth'

export function weekReducer(
  state: CalendarState,
  action: CalendarAction,
  context: ReducerContext
): ReducerResult | null {
  if (context.type !== 'week') {
    return null
  }

  // Handle both SELECT_WEEK and SELECT_DATE for week type
  if (action.type === 'SELECT_WEEK' || action.type === 'SELECT_DATE') {
    const dayToUse = action.payload

    // Calculate week bounds for the selected day
    const weekBounds = getWeekBounds(
      dayToUse,
      context.calendarSystem,
      context.weekStart
    )
    const currentWeek = state.selectedValue as Week | null
    // getWeekBounds fills in 00:00 when the picked day has no time. Use the
    // previous times instead, or include the whole last day.
    const keepTime = context.withTime && getTime(dayToUse) === null
    const newValue: Week = {
      from: {
        ...weekBounds.from,
        ...(keepTime && getTime(currentWeek?.from))
      },
      to: {
        ...(keepTime ? endOfDay(weekBounds.to) : weekBounds.to),
        ...(keepTime && getTime(currentWeek?.to))
      }
    }

    const newDisplayMonth = resolveDisplayMonth(
      state.displayMonth,
      newValue,
      context.numberOfMonths,
      context.calendarSystem,
      'week'
    )

    return {
      state: {
        selectedValue: newValue,
        displayMonth: newDisplayMonth,
        currentView: 'calendar'
      },
      emittedValue: newValue
    }
  }

  return null
}
