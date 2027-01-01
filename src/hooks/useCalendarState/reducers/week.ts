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
import { endOfDay, startOfDay } from '../../../utils/date-comparison'
import { getTime } from '../../../utils/time'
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
    // Without a time, keep the previous times, or include the whole last day
    const keepTime = context.withTime && getTime(dayToUse) === null
    const newValue: Week = {
      from: {
        ...(keepTime ? startOfDay(weekBounds.from) : weekBounds.from),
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
