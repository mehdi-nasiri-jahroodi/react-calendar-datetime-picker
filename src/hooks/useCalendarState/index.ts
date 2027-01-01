/**
 * useCalendarState Hook
 * Refactored into a clean, modular structure
 * Main hook is now small (~50 lines), only responsible for:
 * - creating reducer context
 * - running the reducer and reporting the new value
 * - syncing initValue
 * - exposing action creators
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  Day,
  Range,
  Multi,
  InitValueInput,
  CalendarLocale,
  CalendarType,
  CalendarTranslations,
  CalendarUILocale,
  RangeDate
} from '../../types'
import {
  extractMonthFromValue,
  areNormalizedValuesEqual,
  areValuesEqual
} from '../../utils/normalize'
import { convertToJsDate } from '../../utils/date-conversion'
import { formatValueToString } from '../../utils/formatting'
import type { CalendarState, CalendarAction, ReducerContext } from './types'
import { calendarReducer } from './reducers'
import { createActions } from './actions'
import { getStartDay } from './helpers/resolveDisplayMonth'

/**
 * Hook options
 */
export interface UseCalendarStateOptions {
  /** Initial value - should be normalized (Day | Range | Multi | null) */
  initValue?: Day | Range | Multi | null
  /** The initValue of the app, to tell if the app changed it */
  initValueProp?: InitValueInput
  /** Month in the server HTML while hydrating, such as "2026-12" */
  serverMonth?: string | null
  /** Calendar system */
  calendarSystem: CalendarLocale
  /** Calendar selection type */
  type: CalendarType
  /** Enable time selection */
  withTime?: boolean
  /** Number of months displayed */
  numberOfMonths?: 1 | 2 | 3
  /** First day of the week (0 = Sunday, 6 = Saturday) */
  weekStart?: number
  /** First and last selectable day, for the month to open on */
  minDate?: Day
  maxDate?: Day
  /** Callback when value changes */
  onChange?: (
    normalizedValue: Day | Range | Multi | null,
    jsDateValue: Date | RangeDate | Date[] | null,
    formattedString: string | null
  ) => void
  /** Callback when the user changes the value, before onChange */
  onUserChange?: (value: Day | Range | Multi | null) => void
  /** Callback after onChange, unless only the time changed */
  onDaySelect?: (value: Day | Range | Multi | null) => void
  /** Callback when the user changes the value */
  onCalenderChange?: (
    normalizedValue: Day | Range | Multi | null,
    jsDateValue: Date | RangeDate | Date[] | null,
    formattedString: string | null
  ) => void
  /** Custom date format string */
  dateFormat?: string
  /** Locale for formatting */
  locale?: CalendarUILocale
  /** Translations object (includes number system and labels) */
  translations?: CalendarTranslations
}

/**
 * Move the start day to the month the server rendered while hydrating
 */
function getInitialMonth(
  serverMonth: string | null | undefined,
  startDay: Day
): Day {
  const [year, month] = (serverMonth ?? '').split('-').map(Number)
  return year && month ? { ...startDay, year, month } : startDay
}

/**
 * useCalendarState Hook
 */
export function useCalendarState(options: UseCalendarStateOptions) {
  const {
    initValue,
    initValueProp,
    serverMonth,
    calendarSystem,
    type,
    withTime = false,
    numberOfMonths = 1,
    weekStart,
    minDate,
    maxDate,
    onChange,
    onUserChange,
    onDaySelect,
    onCalenderChange,
    dateFormat,
    locale,
    translations
  } = options

  // Extract month from normalized initValue for initial display month
  const monthFromInitValue = extractMonthFromValue(initValue || null)

  // Initial state
  const initialState: CalendarState = {
    selectedValue: initValue || null,
    displayMonth:
      monthFromInitValue ||
      getInitialMonth(
        serverMonth,
        getStartDay(calendarSystem, { minDate, maxDate })
      ),
    currentView: 'calendar'
  }

  // Reducer context
  const context: ReducerContext = {
    type,
    calendarSystem,
    withTime,
    numberOfMonths,
    weekStart,
    minDate,
    maxDate
  }

  const [state, setState] = useState(initialState)

  // Report a value the user selected.
  // Conversion and formatting happen at the output boundary
  const reportChange = (
    normalizedValue: Day | Range | Multi | null,
    isTimeChange: boolean
  ) => {
    // Convert to JavaScript Date objects (always Gregorian)
    const jsDateValue = convertToJsDate(
      normalizedValue,
      type,
      calendarSystem,
      withTime
    )

    // Determine number system from locale or translations
    const numberSystem =
      translations?.numbers || (locale === 'fa' ? 'persian' : 'latin')

    // Get from/to labels from translations
    const fromLabel = translations?.labels?.from || 'from'
    const toLabel = translations?.labels?.to || 'to'

    // Format to string
    const formattedString = formatValueToString(
      normalizedValue,
      type,
      numberSystem,
      withTime,
      dateFormat,
      fromLabel,
      toLabel,
      translations?.labels?.week,
      translations?.labels
    )

    onUserChange?.(normalizedValue)

    // Call onChange with three parameters
    onChange?.(normalizedValue, jsDateValue, formattedString)

    onCalenderChange?.(normalizedValue, jsDateValue, formattedString)

    if (!isTimeChange) {
      onDaySelect?.(normalizedValue)
    }
  }

  // Latest state and props, so dispatch can stay the same function
  const stateRef = useRef(state)
  const latestRef = useRef({ context, reportChange })
  useEffect(() => {
    latestRef.current = { context, reportChange }
  })

  // Run the reducer and report the value here, and not after the next render:
  // the app can remove the calendar in the same click, such as close a popover
  // in onDateSelect, and then there is no next render.
  const dispatch = useCallback((action: CalendarAction) => {
    const { context, reportChange } = latestRef.current
    const result = calendarReducer(stateRef.current, action, context)
    stateRef.current = result.state
    setState(result.state)
    if (result.emittedValue !== undefined) {
      reportChange(result.emittedValue, action.type === 'UPDATE_TIME')
    }
  }, [])

  // The server can render in another month. Show the current one after hydration.
  const isServerMonthRef = useRef(!!serverMonth && !monthFromInitValue)
  useEffect(() => {
    if (!isServerMonthRef.current) return
    isServerMonthRef.current = false
    dispatch({
      type: 'SET_DISPLAY_MONTH',
      payload: getStartDay(calendarSystem, { minDate, maxDate })
    })
  }, [calendarSystem, minDate, maxDate, dispatch])

  // Track previous initValue to detect changes
  const prevRef = useRef({ initValue, initValueProp, withTime })

  // Sync initValue when it changes externally
  // Use deep content comparison instead of reference comparison to prevent
  // unnecessary re-synchronization when props are recreated with identical content
  // This fixes a race condition in test environments where object references change
  // even when the content (year, month, day, etc.) remains the same
  useEffect(() => {
    const prev = prevRef.current
    prevRef.current = { initValue, initValueProp, withTime }

    // withTime adds times to initValue, and that is not a new value of the app.
    // Don't replace what the user selected with it.
    const isOnlyTimeAdded =
      withTime !== prev.withTime &&
      initValueProp === prev.initValueProp &&
      areValuesEqual(initValue, prev.initValue, true) &&
      !areNormalizedValuesEqual(stateRef.current.selectedValue, prev.initValue)

    if (
      !isOnlyTimeAdded &&
      !areNormalizedValuesEqual(initValue, prev.initValue)
    ) {
      dispatch({ type: 'SYNC_INIT_VALUE', payload: initValue || null })
    } else if (withTime && !prev.withTime) {
      dispatch({ type: 'ADD_MISSING_TIMES' })
    }
  }, [initValue, initValueProp, withTime, dispatch])

  // Create action creators. They only call dispatch in event handlers and
  // effects, so it doesn't read the refs during render
  // eslint-disable-next-line react-hooks/refs
  const actions = createActions(dispatch)

  return {
    state,
    actions
  }
}

// Re-export types
export type { CalendarState, CalendarAction } from './types'
