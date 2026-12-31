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
import { formatDateForInput, type AmPmLabels } from '../utils/formatting'
import { isDateSelectable, isValidNormalizedValue } from '../utils/validation'

export interface UseValidInitValueOptions {
  initValue: InitValueInput | undefined
  constraints: CalendarConstraintsInput | undefined
  calendarSystem: CalendarLocale
  type: CalendarType
  weekStart?: number
  dateFormat?: string
  /** To read a text with a translated AM or PM */
  amPmLabels?: AmPmLabels
  /** Whether the times of a range or week count */
  withTime?: boolean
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
 * has the value that the calendar no longer shows. Of multiple dates, only the
 * ones that are not allowed are rejected.
 */
export function useValidInitValue({
  initValue,
  constraints: constraintsInput,
  calendarSystem,
  type,
  weekStart,
  dateFormat,
  amPmLabels,
  withTime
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
        dateFormat,
        amPmLabels,
        withTime
      ),
    [
      initValue,
      calendarSystem,
      type,
      weekStart,
      dateFormat,
      amPmLabels,
      withTime
    ]
  )

  const { value, errors: initValueErrors } = useMemo(() => {
    const { value, errors } = normalized
    const options = { ...constraints, calendarSystem }
    if (isValidNormalizedValue(value, type, options)) {
      return { value, errors }
    }

    let allowed: Multi | null = null
    let rejected = value
    if (Array.isArray(value)) {
      const days = value.filter((day) => isDateSelectable(day, options))
      allowed = days.length > 0 ? days : null
      rejected = value.filter((day) => !days.includes(day))
    }

    // The date is part of the message, so another rejected date is a new error
    const date = formatDateForInput(rejected, 'latin', type)
    const error: CalendarError = {
      type: 'validation',
      field: 'initValue',
      value: initValue,
      message: `initValue is not allowed by the constraints: ${date}`
    }
    return { value: allowed, errors: [...errors, error] }
  }, [normalized, constraints, type, calendarSystem, initValue])

  return { value, constraints, constraintsErrors, initValueErrors }
}
