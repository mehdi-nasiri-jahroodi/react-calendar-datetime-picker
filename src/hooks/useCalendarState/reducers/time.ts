/**
 * Time update reducer
 * Handles UPDATE_TIME and ADD_MISSING_TIMES actions
 * All time merging logic is centralized here
 */

import type {
  CalendarState,
  CalendarAction,
  ReducerContext,
  ReducerResult
} from '../types'
import type { Day, Range, Week } from '../../../types'
import { isSameDay } from '../../../utils/date-comparison'
import { addFullDayTimes, limitEndTime, resolveTime } from '../../../utils/time'

export function timeReducer(
  state: CalendarState,
  action: CalendarAction,
  context: ReducerContext
): ReducerResult | null {
  if (action.type === 'ADD_MISSING_TIMES') {
    const { selectedValue } = state
    if (!selectedValue || context.type === 'multi') return null
    return {
      state: {
        selectedValue:
          context.type === 'single'
            ? resolveTime(selectedValue as Day, context.withTime)
            : addFullDayTimes(selectedValue as Range, context.withTime)
      }
    }
  }

  if (action.type !== 'UPDATE_TIME') {
    return null
  }

  const { day, hour, minute, target } = action.payload

  if (context.type === 'single') {
    // The date can be cleared before a time wheel reports its last change
    if (!state.selectedValue) {
      return null
    }
    const updatedDay = { ...day, hour, minute }
    return {
      state: {
        selectedValue: updatedDay
      },
      emittedValue: updatedDay
    }
  }

  if (context.type === 'range' || context.type === 'week') {
    const current = state.selectedValue as Range | Week | null
    if (!current) {
      return null
    }

    // Without a target, find the edited side by its day. That can't tell the
    // sides of a same-day range apart, so the time selectors pass a target.
    const matches = (side: 'from' | 'to') => {
      const sideDay = current[side]
      if (!sideDay || (target && target !== side)) return false
      return isSameDay(sideDay, day, context.calendarSystem)
    }
    const side = matches('from') ? 'from' : matches('to') ? 'to' : null
    if (!side) {
      return null
    }

    const updated: Range = {
      ...current,
      [side]: { ...current[side], hour, minute }
    }
    const newValue: Range = {
      from: updated.from,
      to:
        updated.to &&
        limitEndTime(updated.from, updated.to, context.calendarSystem)
    }

    return {
      state: {
        selectedValue: newValue
      },
      emittedValue: newValue
    }
  }

  // Multi mode doesn't support time selection
  return null
}
