/**
 * Range selection reducer
 * Handles range selection actions (SELECT_RANGE_START, SELECT_RANGE_END, SELECT_RANGE_DIRECT)
 */

import type {
  CalendarState,
  CalendarAction,
  ReducerContext,
  ReducerResult
} from '../types'
import type { Day, Range } from '../../../types'
import {
  addFullDayTimes,
  END_TIME,
  getTime,
  limitEndTime,
  resolveTime
} from '../../../utils/time'
import { resolveDisplayMonth } from '../helpers/resolveDisplayMonth'
import { isBefore } from '../../../utils/date-comparison'

/**
 * Complete a range with its second picked day
 */
function completeRange(
  startDay: Day,
  picked: Day,
  pendingEndTime: CalendarState['pendingEndTime'],
  { withTime, calendarSystem }: ReducerContext
): Range {
  // The start of an initValue can have no time
  const start = resolveTime(startDay, withTime)
  const isReversed = isBefore(picked, start, calendarSystem)

  if (isReversed && withTime) {
    // Swap the days only: start and end times stay on their own side
    return {
      from: resolveTime(picked, withTime, start),
      to: { ...start, ...(pendingEndTime ?? END_TIME) }
    }
  }

  const end = resolveTime(picked, withTime, pendingEndTime, END_TIME)
  if (isReversed) {
    return { from: end, to: start }
  }

  // The end time can be earlier than the start time on the same day
  return {
    from: start,
    to: withTime ? limitEndTime(start, end, calendarSystem) : end
  }
}

export function rangeReducer(
  state: CalendarState,
  action: CalendarAction,
  context: ReducerContext
): ReducerResult | null {
  if (context.type !== 'range') {
    return null
  }

  const currentRange = state.selectedValue as Range | null

  switch (action.type) {
    case 'SELECT_RANGE_START': {
      const fromWithTime = resolveTime(
        action.payload,
        context.withTime,
        currentRange?.from
      )
      const newRange: Range = { from: fromWithTime, to: null }
      return {
        state: {
          selectedValue: newRange,
          pendingEndTime: getTime(currentRange?.to) ?? state.pendingEndTime,
          displayMonth: {
            year: action.payload.year,
            month: action.payload.month,
            day: 1
          }
        },
        emittedValue: newRange
      }
    }

    case 'SELECT_RANGE_END': {
      if (!currentRange || !currentRange.from) {
        return null
      }

      const finalRange = completeRange(
        currentRange.from,
        action.payload,
        state.pendingEndTime,
        context
      )

      return {
        state: {
          selectedValue: finalRange,
          pendingEndTime: null
        },
        emittedValue: finalRange
      }
    }

    case 'SELECT_RANGE_DIRECT': {
      const { from, to } = addFullDayTimes(action.payload, context.withTime)
      // A preset on one day can have an end time before its start time
      const newRange: Range = {
        from,
        to:
          to && context.withTime
            ? limitEndTime(from, to, context.calendarSystem)
            : to
      }
      const newDisplayMonth = resolveDisplayMonth(
        state.displayMonth,
        newRange,
        context.numberOfMonths,
        context.calendarSystem,
        'range'
      )

      return {
        state: {
          selectedValue: newRange,
          pendingEndTime: null,
          displayMonth: newDisplayMonth,
          currentView: 'calendar'
        },
        emittedValue: newRange
      }
    }

    case 'SELECT_DATE': {
      // Handle SELECT_DATE for range type
      // If no range exists or range is complete, start new range
      if (!currentRange || !currentRange.from || currentRange.to) {
        const newRange: Range = {
          from: resolveTime(
            action.payload,
            context.withTime,
            currentRange?.from
          ),
          to: null
        }
        const newDisplayMonth = resolveDisplayMonth(
          state.displayMonth,
          newRange,
          context.numberOfMonths,
          context.calendarSystem,
          'range',
          newRange
        )

        return {
          state: {
            selectedValue: newRange,
            pendingEndTime: getTime(currentRange?.to),
            displayMonth: newDisplayMonth,
            currentView: 'calendar'
          },
          emittedValue: newRange
        }
      }

      // If we have a start date, set end date
      if (currentRange.from) {
        const finalRange = completeRange(
          currentRange.from,
          action.payload,
          state.pendingEndTime,
          context
        )

        // Only update displayMonth when starting a new range, not when completing
        const newDisplayMonth = resolveDisplayMonth(
          state.displayMonth,
          finalRange,
          context.numberOfMonths,
          context.calendarSystem,
          'range',
          currentRange
        )

        return {
          state: {
            selectedValue: finalRange,
            pendingEndTime: null,
            displayMonth: newDisplayMonth,
            currentView: 'calendar'
          },
          emittedValue: finalRange
        }
      }

      return null
    }

    default:
      return null
  }
}
