import { useMemo } from 'react'
import type {
  CalendarLocale,
  CalendarType,
  InitValueInput,
  Day,
  Range,
  Multi
} from '../types'
import type {
  CalendarConstraints,
  CalendarConstraintsInput,
  CalendarError
} from '../types/calendar'
import { normalizeInitValueWithErrors } from '../utils/normalize'
import { normalizeConstraintsProps } from '../utils/constraints'
import { formatDateForInput } from '../utils/formatting'
import { isValidNormalizedValue } from '../utils/validation'

export interface UseValidInitValueOptions {
  initValue: InitValueInput | undefined
  constraints: CalendarConstraintsInput | undefined
  calendarSystem: CalendarLocale
  type: CalendarType
  weekStart?: number
  dateFormat?: string
}

export interface ValidInitValueResult {
  /** The normalized value, or null when it is empty, invalid or not allowed */
  value: Day | Range | Multi | null
  constraints: CalendarConstraints
  constraintsErrors: CalendarError[]
  initValueErrors: CalendarError[]
}

/**
 * Normalize initValue and the constraints, and reject a value that the
 * constraints don't allow. The rejection is an error, because the parent still
 * has the value that the calendar no longer shows.
 */
export function useValidInitValue({
  initValue,
  constraints: constraintsInput,
  calendarSystem,
  type,
  weekStart,
  dateFormat
}: UseValidInitValueOptions): ValidInitValueResult {
  const { constraints, errors: constraintsErrors } = useMemo(
    () =>
      normalizeConstraintsProps(
        constraintsInput,
        calendarSystem,
        type,
        dateFormat
      ),
    [constraintsInput, calendarSystem, type, dateFormat]
  )

  const normalized = useMemo(
    () =>
      normalizeInitValueWithErrors(
        initValue,
        calendarSystem,
        type,
        'initValue',
        weekStart,
        dateFormat
      ),
    [initValue, calendarSystem, type, weekStart, dateFormat]
  )

  const { value, errors: initValueErrors } = useMemo(() => {
    const { value, errors } = normalized
    if (
      isValidNormalizedValue(value, type, { ...constraints, calendarSystem })
    ) {
      return { value, errors }
    }

    // The date is part of the message, so another rejected date is a new error
    const date = formatDateForInput(value, 'latin', type)
    const error: CalendarError = {
      type: 'validation',
      field: 'initValue',
      value: initValue,
      message: `initValue is not allowed by the constraints: ${date}`
    }
    return { value: null, errors: [...errors, error] }
  }, [normalized, constraints, type, calendarSystem, initValue])

  return { value, constraints, constraintsErrors, initValueErrors }
}
