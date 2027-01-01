/**
 * Date selection reducer
 * Handles SELECT_DATE action for single date selection
 */

import type { Day } from '../../../types'
import type {
  CalendarState,
  CalendarAction,
  ReducerContext,
  ReducerResult
} from '../types'
import { resolveTime } from '../../../utils/time'
import { resolveDisplayMonth } from '../helpers/resolveDisplayMonth'

export function dateSelectionReducer(
  state: CalendarState,
  action: CalendarAction,
  context: ReducerContext
): ReducerResult | null {
  if (action.type !== 'SELECT_DATE' || context.type !== 'single') {
    return null
  }

  const dayWithTime = resolveTime(
    action.payload,
    context.withTime,
    state.selectedValue as Day | null
  )
  const newDisplayMonth = resolveDisplayMonth(
    state.displayMonth,
    dayWithTime,
    context.numberOfMonths,
    context.calendarSystem,
    'single'
  )

  return {
    state: {
      selectedValue: dayWithTime,
      displayMonth: newDisplayMonth,
      currentView: 'calendar'
    },
    emittedValue: dayWithTime
  }
}
