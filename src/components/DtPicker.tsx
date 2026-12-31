import React, { useMemo, ReactNode, useCallback } from 'react'
import type { Day, Range, Multi, RangeDate } from '../types'
import type {
  CalendarSelectionSingle,
  CalendarSelectionRange,
  CalendarSelectionMulti,
  CalendarSelectionWeek,
  SharedCalendarProps
} from '../types/calendar'
import { CalendarCore } from './CalendarCore'
import { DtPickerTrigger } from './DtPickerTrigger'
import {
  useCalendarPicker,
  useModalPosition,
  useCalendarSetup,
  useCalendarCallbacks,
  useModalState,
  useCalendarErrorHandling,
  useStableInitValue
} from '../hooks'
import { normalizeCalendarSystem } from '../utils/date-conversion'
import { detectTimeFormatFromDateFormat } from '../utils/formatting'

// Elements that need their click, also inside a label
const INTERACTIVE_ELEMENTS =
  'a, button, input, label, select, summary, textarea, [contenteditable]'

interface DtPickerPropsBase extends SharedCalendarProps {
  /**
   * Show time in input field
   * @default false
   */
  showTimeInput?: boolean
  /**
   * Show clear button
   * @default false
   */
  clearBtn?: boolean
  /**
   * Make input required, so a form can't be submitted without a date.
   * Has no effect with triggerElement.
   * @default false
   */
  isRequired?: boolean
  /**
   * Disable the picker
   * @default false
   */
  isDisabled?: boolean
  /**
   * Placeholder text
   * @default 'Select date', translated to the locale
   */
  placeholder?: string
  /**
   * Custom CSS class for input
   */
  inputClass?: string
  /**
   * Auto-close calendar after a day is selected. Changing the time never closes it.
   * @default true, or false with withTime so the time can be set
   */
  autoClose?: boolean
  /**
   * Input element ID
   */
  inputId?: string
  /**
   * Custom trigger element to replace the default input field
   * When provided, the input field will not be rendered
   */
  triggerElement?: ReactNode
  /**
   * Custom CSS class for trigger wrapper when using custom trigger
   */
  triggerClass?: string
}

export interface DtPickerPropsSingle
  extends DtPickerPropsBase, CalendarSelectionSingle {}

export interface DtPickerPropsRange
  extends DtPickerPropsBase, CalendarSelectionRange {}

export interface DtPickerPropsMulti
  extends DtPickerPropsBase, CalendarSelectionMulti {}

export interface DtPickerPropsWeek
  extends DtPickerPropsBase, CalendarSelectionWeek {}

export type DtPickerProps =
  | DtPickerPropsSingle
  | DtPickerPropsRange
  | DtPickerPropsMulti
  | DtPickerPropsWeek

const DtPickerInner: React.FC<DtPickerProps> = (props) => {
  const {
    initValue: initValueInput,
    onChange,
    type = 'single',
    withTime: withTimeProp = false,
    timePicker,
    showTimeInput = false,
    calendarSystem = 'gregorian',
    showWeekend = false,
    weekStart,
    clearBtn = false,
    todayBtn = false,
    presetRanges,
    isDisabled = false,
    isRequired = false,
    constraints: constraintsInput,
    placeholder,
    inputClass,
    triggerElement,
    triggerClass,
    calenderModalClass,
    autoClose = !withTimeProp,
    inputId,
    dateFormat,
    numberOfMonths = 1,
    locale,
    customization,
    dark = false,
    yearListStyle = 'grid',
    enlargeSelectedDay = true,
    showGregorianDays = false,
    onDateSelect,
    onMonthSelect,
    onYearSelect,
    onViewChange,
    onMonthNavigate,
    onGoToToday,
    onError
  } = props

  // The time of multiple dates can't be selected
  const withTime = withTimeProp && type !== 'multi'

  const [initValue, markUserSelection] = useStableInitValue(
    initValueInput,
    withTime
  )

  // 🎯 Use consolidated calendar setup hook
  const {
    normalizedCalendarSystem,
    effectiveLocale,
    translations,
    effectiveWeekStart
  } = useCalendarSetup(calendarSystem, locale, weekStart, customization)

  // 🎯 Use modal state hook (encapsulates all modal behavior)
  const {
    isOpen,
    handlers: modalHandlers,
    refs: { pickerRef, modalRef }
  } = useModalState()

  // The picker can be disabled while it is open
  if (isDisabled && isOpen) {
    modalHandlers.close()
  }

  // Create wrapper refs for trigger
  const inputRef = useMemo(() => React.createRef<HTMLInputElement>(), [])
  const triggerRef = useMemo(() => React.createRef<HTMLElement>(), [])

  // Detect time format from dateFormat string
  const timeFormat = detectTimeFormatFromDateFormat(dateFormat)

  // Use calendar picker hook for shared calendar logic
  const {
    state,
    actions,
    constraints,
    constraintsErrors,
    initValueErrors,
    displayValue
  } = useCalendarPicker(
    initValue,
    onChange as
      | ((
          normalizedValue: Day | Range | Multi | null,
          jsDateValue: Date | RangeDate | Date[] | null,
          formattedString: string | null
        ) => void)
      | undefined,
    type,
    normalizedCalendarSystem,
    withTime,
    constraintsInput,
    showTimeInput,
    autoClose,
    modalHandlers.close,
    dateFormat,
    numberOfMonths,
    translations,
    effectiveWeekStart,
    markUserSelection
  )

  // 🎯 Use error handling hook
  useCalendarErrorHandling(constraintsErrors, initValueErrors, onError)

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
    onDateSelect,
    onMonthSelect,
    onYearSelect,
    onViewChange,
    onMonthNavigate,
    onGoToToday,
    type
  })

  // Use modal position hook
  const { modalPosition } = useModalPosition(
    triggerRef,
    modalRef,
    isOpen,
    translations.direction,
    modalHandlers.close
  )

  // Handle trigger click (works for both input and custom trigger)
  const handleTriggerClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      if (isDisabled) return
      // Don't open on the month or view the user browsed to last time
      if (!isOpen) actions.resetView()
      modalHandlers.toggle()
    },
    [isDisabled, isOpen, actions, modalHandlers]
  )

  // Handle input keydown (Enter to open)
  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !isDisabled && !isOpen) {
        e.preventDefault()
        actions.resetView()
        modalHandlers.open()
      }
    },
    [isDisabled, isOpen, actions, modalHandlers]
  )

  // Handle clear button
  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      actions.clearSelection()
      modalHandlers.close()
    },
    [actions, modalHandlers]
  )

  // A <label> around the picker sends clicks in the calendar to the input, and
  // that would close the calendar
  const handleModalClick = useCallback((e: React.MouseEvent) => {
    const modal = e.currentTarget
    const target = e.target as Element
    if (
      modal.closest('label') &&
      // Not in a portal of a custom time picker
      modal.contains(target) &&
      !modal.contains(target.closest(INTERACTIVE_ELEMENTS))
    ) {
      e.preventDefault()
    }
  }, [])

  const modalClass = `calendar-picker-modal ${calenderModalClass || ''}`

  return (
    <div
      ref={pickerRef}
      className='calendar-picker'
      dir={translations.direction}
    >
      <DtPickerTrigger
        triggerElement={triggerElement}
        displayValue={displayValue}
        placeholder={placeholder ?? translations.labels.selectDate ?? ''}
        isDisabled={isDisabled}
        isRequired={isRequired}
        isOpen={isOpen}
        clearBtn={clearBtn}
        hasSelectedValue={
          Array.isArray(state.selectedValue)
            ? state.selectedValue.length > 0
            : !!state.selectedValue
        }
        onTriggerClick={handleTriggerClick}
        onInputKeyDown={handleInputKeyDown}
        onClear={handleClear}
        inputRef={inputRef as React.RefObject<HTMLInputElement>}
        triggerRef={triggerRef as React.RefObject<HTMLElement>}
        inputId={inputId}
        inputClass={inputClass}
        triggerClass={triggerClass}
        translationsClear={translations.labels.clear}
        translationsOpen={translations.labels.openCalendar}
        translationsSelectDate={translations.labels.selectDate}
        customization={customization}
        dark={dark}
      />

      {isOpen && (
        <div
          ref={modalRef}
          className={modalClass}
          onClick={handleModalClick}
          role='dialog'
          aria-modal='true'
          aria-label={
            type === 'range'
              ? translations.labels.selectDateRange
              : type === 'multi'
                ? translations.labels.selectMultipleDates
                : type === 'week'
                  ? translations.labels.selectWeek
                  : translations.labels.selectDate
          }
          data-theme={dark ? 'dark' : undefined}
          style={{
            position: 'fixed',
            top: modalPosition ? `${modalPosition.top}px` : '-9999px',
            left: modalPosition ? `${modalPosition.left}px` : '-9999px',
            // Off screen until positioned. Not hidden, because browsers can't
            // focus hidden elements.
            zIndex: 1000
          }}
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
            dateFormat={dateFormat}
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
            autoFocus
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
      )}
    </div>
  )
}

/**
 * DtPicker Component
 *
 * A date picker with input field that opens a modal calendar.
 *
 * @example
 * ```tsx
 * import { DtPicker } from 'react-calendar-datetime-picker'
 *
 * function App() {
 *   const [date, setDate] = useState(null)
 *   return <DtPicker onChange={setDate} calendarSystem="gregorian" />
 * }
 * ```
 */
export const DtPicker: React.FC<DtPickerProps> = (props) => {
  // The selected value and displayed month only make sense for the type and
  // calendar system they were made with, so start over when one of them changes.
  return (
    <DtPickerInner
      key={`${props.type ?? 'single'}-${normalizeCalendarSystem(props.calendarSystem)}`}
      {...props}
    />
  )
}

DtPicker.displayName = 'DtPicker'
