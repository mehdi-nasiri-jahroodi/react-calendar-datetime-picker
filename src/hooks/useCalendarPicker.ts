import { useMemo, useEffect, useRef } from 'react'
import type {
  CalendarLocale,
  CalendarType,
  InitValueInput,
  Day,
  Range,
  Multi,
  RangeDate
} from '../types'
import type {
  CalendarConstraintsInput,
  CalendarTranslations
} from '../types/calendar'
import { areValuesEqual } from '../utils/normalize'
import { formatDateForInput, formatValueToString } from '../utils/formatting'
import { convertToJsDate } from '../utils/date-conversion'
import { useCalendarState } from './useCalendarState'
import { useValidInitValue } from './useValidInitValue'

/**
 * Hook that encapsulates calendar logic shared between DtPicker and DtCalendar
 * Handles normalization, state management, and formatting
 */
export function useCalendarPicker(
  initValue: InitValueInput | undefined,
  onChange:
    | ((
        normalizedValue: Day | Range | Multi | null,
        jsDateValue: Date | RangeDate | Date[] | null,
        formattedString: string | null
      ) => void)
    | undefined,
  type: CalendarType,
  calendarSystem: CalendarLocale,
  withTime: boolean,
  constraintsInput: CalendarConstraintsInput | undefined,
  showTimeInput: boolean,
  autoClose?: boolean,
  onClose?: () => void,
  dateFormat?: string,
  numberOfMonths: 1 | 2 | 3 = 1,
  translations?: CalendarTranslations,
  weekStart?: number,
  onUserChange?: () => void
) {
  const {
    value: validatedInitValue,
    constraints,
    constraintsErrors,
    initValueErrors
  } = useValidInitValue({
    initValue,
    constraints: constraintsInput,
    calendarSystem,
    type,
    weekStart,
    dateFormat,
    amPmLabels: translations?.labels,
    withTime
  })

  // Track previous initValue to only convert when it actually changes from props
  const prevInitValueRef = useRef<InitValueInput | undefined>(undefined)
  // The last value the parent knows. It can come back in another format, such as
  // the text of onChange, and then onChange must not run again.
  const knownValueRef = useRef<Day | Range | Multi | null>(null)

  // Auto-convert initValue to normalized format if they differ
  // This ensures parent state is consistent with internal state
  // Only runs when initValue prop actually changes (not on every render)
  useEffect(() => {
    // Only convert if initValue prop changed from previous value (including initial mount)
    const initValueChanged = !areValuesEqual(
      prevInitValueRef.current,
      initValue
    )

    if (initValueChanged && validatedInitValue && onChange) {
      // Only convert if the format differs (string/Date vs Day object)
      if (
        !areValuesEqual(initValue, validatedInitValue) &&
        !areValuesEqual(knownValueRef.current, validatedInitValue, !withTime)
      ) {
        // Convert to JavaScript Date objects (always Gregorian)
        const jsDateValue = convertToJsDate(
          validatedInitValue,
          type,
          calendarSystem,
          withTime
        )

        // Determine number system from locale or translations
        const numberSystem = translations?.numbers || 'latin'

        // Get from/to labels from translations
        const fromLabel = translations?.labels?.from || 'from'
        const toLabel = translations?.labels?.to || 'to'

        // Format to string
        const formattedString = formatValueToString(
          validatedInitValue,
          type,
          numberSystem,
          withTime,
          dateFormat,
          fromLabel,
          toLabel,
          translations?.labels?.week,
          translations?.labels
        )

        // Call onChange with three parameters
        onChange(validatedInitValue, jsDateValue, formattedString)
      }
    }

    if (initValueChanged) knownValueRef.current = validatedInitValue
    prevInitValueRef.current = initValue
  }, [
    initValue,
    validatedInitValue,
    onChange,
    type,
    calendarSystem,
    translations,
    withTime,
    dateFormat
  ])

  // Use calendar state hook
  const { state, actions } = useCalendarState({
    initValue: validatedInitValue,
    initValueProp: initValue,
    calendarSystem: calendarSystem,
    type,
    onChange,
    onUserChange: (value) => {
      knownValueRef.current = value
      onUserChange?.()
    },
    onDaySelect: (normalizedValue) => {
      // Auto-close modal after selection if enabled
      if (autoClose && onClose) {
        if (type === 'single' || type === 'week') {
          onClose()
        } else if (
          type === 'range' &&
          normalizedValue &&
          'from' in normalizedValue &&
          normalizedValue.from &&
          normalizedValue.to
        ) {
          onClose()
        }
      }
    },
    withTime,
    numberOfMonths,
    weekStart,
    minDate: constraints.minDate,
    maxDate: constraints.maxDate,
    dateFormat,
    locale: undefined, // useCalendarPicker doesn't have locale, will use translations
    translations
  })

  // Format display value for input (use state.selectedValue from calendar)
  const displayValue = useMemo(() => {
    const fromLabel = translations?.labels?.from || 'from'
    const toLabel = translations?.labels?.to || 'to'
    const numberSystem = translations?.numbers || 'latin'
    return formatDateForInput(
      state.selectedValue,
      numberSystem,
      type,
      showTimeInput && withTime,
      fromLabel,
      toLabel,
      dateFormat,
      translations?.labels?.week,
      translations?.labels
    )
  }, [
    state.selectedValue,
    type,
    showTimeInput,
    withTime,
    dateFormat,
    translations
  ])

  return {
    state,
    actions,
    constraints,
    constraintsErrors,
    initValueErrors,
    displayValue
  }
}
