import React, { useEffect, useId, useRef } from 'react'
import type { Day, Range, Multi, InitValueInput, RangeDate } from '../types'
import type {
  CalendarSelectionSingle,
  CalendarSelectionRange,
  CalendarSelectionMulti,
  CalendarSelectionWeek,
  SharedCalendarProps
} from '../types/calendar'
import { CalendarCore } from './CalendarCore'
import {
  useCalendarState,
  useCalendarSetup,
  useCalendarCallbacks,
  useCalendarErrorHandling,
  useStableInitValue,
  useValidInitValue,
  useServerMonth
} from '../hooks'
import { areValuesEqual } from '../utils/normalize'
import {
  convertToJsDate,
  normalizeCalendarSystem
} from '../utils/date-conversion'
import {
  formatValueToString,
  detectTimeFormatFromDateFormat
} from '../utils/formatting'

interface DtCalendarPropsBase extends SharedCalendarProps {
  /**
   * Callback that runs when the user changes the value, after onChange.
   * It does not run when initValue is converted.
   */
  onCalenderChange?: (date: Day | Range | Multi | null) => void
}

export interface DtCalendarPropsSingle
  extends DtCalendarPropsBase, CalendarSelectionSingle {}

export interface DtCalendarPropsRange
  extends DtCalendarPropsBase, CalendarSelectionRange {}

export interface DtCalendarPropsMulti
  extends DtCalendarPropsBase, CalendarSelectionMulti {}

export interface DtCalendarPropsWeek
  extends DtCalendarPropsBase, CalendarSelectionWeek {}

export type DtCalendarProps =
  | DtCalendarPropsSingle
  | DtCalendarPropsRange
  | DtCalendarPropsMulti
  | DtCalendarPropsWeek

const DtCalendarInner: React.FC<DtCalendarProps> = (props) => {
  const {
    initValue: initValueInput,
    onChange,
    onCalenderChange,
    type = 'single',
    withTime: withTimeProp = false,
    timePicker,
    calendarSystem = 'gregorian',
    showWeekend = false,
    weekStart,
    todayBtn = false,
    presetRanges,
    enlargeSelectedDay = true,
    showGregorianDays = false,
    dark = false,
    constraints: constraintsInput,
    calenderModalClass,
    customization,
    onError,
    onDateSelect: onDateSelectProp,
    onMonthSelect: onMonthSelectProp,
    onYearSelect: onYearSelectProp,
    onViewChange: onViewChangeProp,
    onMonthNavigate: onMonthNavigateProp,
    onGoToToday: onGoToTodayProp,
    numberOfMonths = 1,
    locale,
    yearListStyle = 'grid'
  } = props

  // The time of multiple dates can't be selected
  const withTime = withTimeProp && type !== 'multi'

  const [initValue, markUserSelection] = useStableInitValue(
    initValueInput,
    withTime
  )

  // Detect time format from dateFormat string
  const timeFormat = detectTimeFormatFromDateFormat(props.dateFormat)

  // 🎯 Use consolidated calendar setup hook
  const {
    normalizedCalendarSystem,
    effectiveLocale,
    translations,
    effectiveWeekStart
  } = useCalendarSetup(calendarSystem, locale, weekStart, customization)

  const {
    value: validatedInitValue,
    constraints,
    constraintsErrors,
    initValueErrors
  } = useValidInitValue({
    initValue,
    constraints: constraintsInput,
    calendarSystem: normalizedCalendarSystem,
    type,
    weekStart: effectiveWeekStart,
    dateFormat: props.dateFormat,
    amPmLabels: translations.labels,
    withTime
  })

  // 🎯 Use error handling hook
  useCalendarErrorHandling(constraintsErrors, initValueErrors, onError)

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
    // Compare content: a value created during render is a new object every time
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
          normalizedCalendarSystem,
          withTime
        )

        // Number system of the language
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
          props.dateFormat,
          fromLabel,
          toLabel,
          translations?.labels?.week,
          translations?.labels
        )

        // Call onChange with three parameters
        // TypeScript needs explicit cast because onChange is a discriminated union
        ;(
          onChange as (
            normalizedValue: Day | Range | Multi | null,
            jsDateValue: Date | RangeDate | Date[] | null,
            formattedString: string | null
          ) => void
        )(validatedInitValue, jsDateValue, formattedString)
      }
    }

    if (initValueChanged) knownValueRef.current = validatedInitValue
    prevInitValueRef.current = initValue
  }, [
    initValue,
    validatedInitValue,
    onChange,
    type,
    normalizedCalendarSystem,
    effectiveLocale,
    translations,
    withTime,
    props.dateFormat
  ])

  const id = useId()
  const serverMonth = useServerMonth(id)

  // Use calendar state hook
  const { state, actions } = useCalendarState({
    initValue: validatedInitValue,
    initValueProp: initValue,
    serverMonth,
    calendarSystem: normalizedCalendarSystem,
    type,
    onChange: onChange as
      | ((
          normalizedValue: Day | Range | Multi | null,
          jsDateValue: Date | RangeDate | Date[] | null,
          formattedString: string | null
        ) => void)
      | undefined,
    onUserChange: (value) => {
      knownValueRef.current = value
      markUserSelection()
    },
    onCalenderChange: onCalenderChange as (
      normalizedValue: Day | Range | Multi | null,
      jsDateValue: Date | RangeDate | Date[] | null,
      formattedString: string | null
    ) => void,
    withTime,
    numberOfMonths,
    weekStart: effectiveWeekStart,
    minDate: constraints.minDate,
    maxDate: constraints.maxDate,
    dateFormat: props.dateFormat,
    locale: effectiveLocale,
    translations
  })

  // 🎯 Use consolidated calendar callbacks hook
  const {
    handleDateSelect,
    handleMonthSelect,
    handleYearSelect,
    handleViewChange,
    handleMonthNavigate,
    handleGoToToday,
    handlePresetRangeSelect
  } = useCalendarCallbacks({
    actions,
    onDateSelect: onDateSelectProp,
    onMonthSelect: onMonthSelectProp,
    onYearSelect: onYearSelectProp,
    onViewChange: onViewChangeProp,
    onMonthNavigate: onMonthNavigateProp,
    onGoToToday: onGoToTodayProp,
    type
  })

  return (
    <div
      id={id}
      data-month={`${state.displayMonth.year}-${state.displayMonth.month}`}
      className={`react-calendar-datetime-picker ${calenderModalClass || ''}`}
      data-theme={dark ? 'dark' : undefined}
    >
      <CalendarCore
        selectedValue={state.selectedValue}
        displayMonth={state.displayMonth}
        currentView={state.currentView}
        calendarSystem={normalizedCalendarSystem}
        locale={effectiveLocale}
        translations={translations}
        type={type}
        withTime={withTime}
        dateFormat={props.dateFormat}
        timeFormat={timeFormat}
        timePicker={timePicker}
        showWeekend={showWeekend}
        weekStart={effectiveWeekStart}
        todayBtn={todayBtn}
        enlargeSelectedDay={enlargeSelectedDay}
        showGregorianDays={showGregorianDays}
        constraints={constraints}
        customization={customization}
        numberOfMonths={numberOfMonths}
        yearListStyle={yearListStyle}
        onDateSelect={handleDateSelect}
        onTimeChange={actions.updateTime}
        onMonthSelect={handleMonthSelect}
        onYearSelect={handleYearSelect}
        onViewChange={handleViewChange}
        onMonthNavigate={handleMonthNavigate}
        onGoToToday={handleGoToToday}
        presetRanges={presetRanges}
        onPresetRangeSelect={handlePresetRangeSelect}
      />
    </div>
  )
}

/**
 * DtCalendar Component
 *
 * A standalone calendar component without input field.
 *
 * @example
 * ```tsx
 * import { DtCalendar } from 'react-calendar-datetime-picker'
 *
 * function App() {
 *   const [date, setDate] = useState(null)
 *   return <DtCalendar onChange={setDate} calendarSystem="jalali" />
 * }
 * ```
 */
export const DtCalendar: React.FC<DtCalendarProps> = (props) => {
  // The selected value and displayed month only make sense for the type and
  // calendar system they were made with, so start over when one of them changes.
  return (
    <DtCalendarInner
      key={`${props.type ?? 'single'}-${normalizeCalendarSystem(props.calendarSystem)}`}
      {...props}
    />
  )
}

DtCalendar.displayName = 'DtCalendar'
