/**
 * Reducer index
 * Loops through all reducers and returns the first non-null update
 */

import type { CalendarState, CalendarAction, ReducerContext } from '../types'
import type { Day, Range, Multi, Week } from '../../../types'
import { dateSelectionReducer } from './dateSelection'
import { rangeReducer } from './range'
import { weekReducer } from './week'
import { multiReducer } from './multi'
import { timeReducer } from './time'
import { navigationReducer } from './navigation'
import { convertToJsDate } from '../../../utils/date-conversion'
import { isValueVisible } from '../helpers/resolveDisplayMonth'
import {
  areNormalizedValuesEqual,
  areValuesEqual,
  extractMonthFromValue
} from '../../../utils/normalize'

/**
 * Main calendar reducer
 * Tries each domain-specific reducer and returns the first non-null result
 */
export function calendarReducer(
  state: CalendarState,
  action: CalendarAction,
  context: ReducerContext
): { state: CalendarState; emittedValue?: Day | Range | Multi | Week | null } {
  // Try each reducer in order
  const reducers = [
    dateSelectionReducer,
    rangeReducer,
    weekReducer,
    multiReducer,
    timeReducer,
    navigationReducer
  ]

  for (const reducer of reducers) {
    const result = reducer(state, action, context)
    if (result) {
      const newState = {
        ...state,
        ...result.state
      }
      return {
        state: newState,
        emittedValue: result.emittedValue
      }
    }
  }

  // Handle CLEAR_SELECTION
  if (action.type === 'CLEAR_SELECTION') {
    return {
      state: {
        ...state,
        selectedValue: null,
        pendingEndTime: null
      },
      emittedValue: null
    }
  }

  // Handle SYNC_INIT_VALUE
  if (action.type === 'SYNC_INIT_VALUE') {
    // The parent passed the emitted value back: keep the display month and
    // pending end time
    if (areNormalizedValuesEqual(action.payload, state.selectedValue)) {
      return { state }
    }

    // The value can also come back as a JavaScript date. That changes its time
    // when a picked day has none, or when daylight saving time skips it, so
    // compare both as JavaScript dates.
    const toJsDate = (value: CalendarState['selectedValue']) =>
      convertToJsDate(
        value,
        context.type,
        context.calendarSystem,
        context.withTime
      )
    if (
      areValuesEqual(toJsDate(action.payload), toJsDate(state.selectedValue))
    ) {
      return { state: { ...state, selectedValue: action.payload } }
    }

    // The app can change the value in onChange, such as sort the dates or round
    // the minutes. Stay on the displayed month when a part of it is visible.
    const displayMonth = isValueVisible(
      action.payload,
      state.displayMonth,
      context.numberOfMonths,
      context.calendarSystem
    )
      ? state.displayMonth
      : extractMonthFromValue(action.payload) || state.displayMonth
    return {
      state: {
        ...state,
        selectedValue: action.payload,
        pendingEndTime: null,
        displayMonth
      }
    }
  }

  // Default: no change
  return { state }
}
