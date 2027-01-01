/**
 * Calendar Grid View Component
 * Displays the calendar grid with days
 */

import React, { useId, useRef, useMemo } from 'react'
import type {
  Day,
  Range,
  Multi,
  Week,
  CalendarLocale,
  CalendarType,
  CalendarTranslations
} from '../types'
import type {
  CalendarConstraints,
  CalendarCustomization,
  PresetRangesConfig,
  TimePickerProps,
  CalendarUILocale
} from '../types/calendar'
import {
  generateCalendarGrid,
  getWeekBounds,
  getMonthsToDisplay,
  getFocusableDay
} from '../utils/calendar-grid'
import { isDateSelectable } from '../utils/validation'
import {
  isDaySelected,
  isDayInRange,
  isRangeStart,
  isRangeEnd
} from '../utils/calendar-selection'
import {
  dayToString,
  formatNumber,
  detectTimeFormatFromDateFormat
} from '../utils/formatting'
import { getToday, jalaliToGregorian } from '../utils/date-conversion'
import { getDaysInRange, isSameMonth } from '../utils/date-comparison'
import {
  getPresetRangesFromConfig,
  isPresetRangeActive
} from '../utils/preset-ranges'
import {
  getRotatedWeekdayNames,
  getWeekendConfig
} from '../utils/weekday-utils'
import { getActiveElement } from '../utils/focus'
import { CalendarHeader } from './CalendarHeader'
import { TimeSelector } from './TimeSelector'
import {
  useKeyboardNavigation,
  useFocusManagement,
  useIsHydrating
} from '../hooks'

export interface CalendarGridViewProps {
  /** Currently selected value */
  selectedValue: Day | Range | Multi | Week | null
  /** Currently displayed month */
  displayMonth: Day
  /** Calendar system */
  calendarSystem: CalendarLocale
  /** Locale for internationalization */
  locale: CalendarUILocale
  /** Translation object */
  translations: CalendarTranslations
  /** Calendar selection type */
  type: CalendarType
  /** Enable time selection */
  withTime?: boolean
  /** Custom date format string (used to detect time format) */
  dateFormat?: string
  /** Time format: '12' for 12-hour format, '24' for 24-hour format (detected from dateFormat if not provided) */
  timeFormat?: '12' | '24'
  /** Selects the time, instead of the dropdowns */
  timePicker?: React.ComponentType<TimePickerProps>
  /** Show weekend highlighting */
  showWeekend?: boolean
  /** First day of the week (0 = Sunday, 6 = Saturday) */
  weekStart?: number
  /** Show today button */
  todayBtn?: boolean
  /** Preset range buttons configuration */
  presetRanges?: PresetRangesConfig
  /** Enlarge selected day text */
  enlargeSelectedDay?: boolean
  /** Show the Gregorian day under every Jalali day */
  showGregorianDays?: boolean
  /** Date constraints */
  constraints?: CalendarConstraints
  /** Customization options */
  customization?: CalendarCustomization
  /** Callback when date is selected */
  onDateSelect: (day: Day) => void
  /** Callback when time changes */
  onTimeChange?: (
    day: Day,
    hour: number,
    minute: number,
    target?: 'from' | 'to'
  ) => void
  /** Callback when navigating months */
  onMonthNavigate: (direction: 'prev' | 'next') => void
  /** Callback when view changes */
  onViewChange: (view: 'months' | 'years') => void
  /** Callback to navigate to today's date */
  onGoToToday?: () => void
  /** Callback when preset range is selected */
  onPresetRangeSelect?: (range: Range) => void
  /** Number of months to display side by side */
  numberOfMonths?: 1 | 2 | 3
  /** Move the focus to the current day on mount */
  autoFocus?: boolean
}

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect

const CalendarGridViewInner: React.FC<CalendarGridViewProps> = (props) => {
  const {
    selectedValue,
    displayMonth,
    calendarSystem,
    locale: _locale,
    translations,
    type,
    withTime = false,
    dateFormat,
    timeFormat,
    timePicker,
    showWeekend = false,
    weekStart,
    todayBtn = false,
    presetRanges,
    enlargeSelectedDay = true,
    showGregorianDays = false,
    constraints = {},
    customization = {},
    onDateSelect,
    onTimeChange,
    onMonthNavigate,
    onViewChange,
    onGoToToday,
    onPresetRangeSelect,
    numberOfMonths = 1,
    autoFocus = false
  } = props

  // Two calendars on one page can show the same day
  const gridId = useId()
  const getDayId = (day: Day) =>
    `day-${day.year}-${day.month}-${day.day}-${gridId}`

  // Detect time format from dateFormat if not provided
  const effectiveTimeFormat =
    timeFormat || detectTimeFormatFromDateFormat(dateFormat)

  const { maxDate, minDate, disabledDates, isDateDisabled } = constraints
  const { classes = {} } = customization

  const { days: daysClass } = classes

  const isRTL = translations.direction === 'rtl'
  // Rotate weekday names based on weekStart and calendar system
  const dayNames = useMemo(
    () =>
      getRotatedWeekdayNames(translations.weekdays, calendarSystem, weekStart),
    [translations.weekdays, calendarSystem, weekStart]
  )
  const monthNames = translations.months

  // Get all months to display
  const monthsToDisplay = useMemo(
    () => getMonthsToDisplay(displayMonth, numberOfMonths, calendarSystem),
    [displayMonth, numberOfMonths, calendarSystem]
  )
  // Months to navigate until a day is displayed, negative for earlier months
  const getMonthOffset = React.useCallback(
    (day: Day) => {
      const [first] = monthsToDisplay
      const index = (day.year - first.year) * 12 + day.month - first.month
      return index < 0 ? index : Math.max(0, index - monthsToDisplay.length + 1)
    },
    [monthsToDisplay]
  )
  const isMonthVisible = React.useCallback(
    (day: Day) => getMonthOffset(day) === 0,
    [getMonthOffset]
  )

  // The server can render on another day, or in another timezone. React doesn't
  // fix different attributes, so leave out today until the page is hydrated.
  // Selected and disabled days can differ too, but they have to be in the HTML.
  // A new key after hydration replaces their elements.
  const isHydrating = useIsHydrating()
  const hydrationKey = isHydrating ? 'server' : 'client'

  // 🟢 Memoize expensive calendar grid generation - only recompute when dependencies change
  const calendarGrids = useMemo(() => {
    return monthsToDisplay.map((month) =>
      generateCalendarGrid(month, calendarSystem, weekStart)
    )
  }, [monthsToDisplay, calendarSystem, weekStart])

  // Refs for keyboard navigation
  const gridRef = useRef<HTMLDivElement>(null)
  const gridElementRef = gridRef as unknown as React.RefObject<HTMLElement>

  // Get selected date for focus management
  const getSelectedDate = (): Day | null => {
    if (!selectedValue) return null
    if (type === 'single') return selectedValue as Day
    if (type === 'range') return (selectedValue as Range).from
    if (type === 'week') {
      // The start can be in the month before the displayed one
      const { from, to } = selectedValue as Week
      return !isMonthVisible(from) && isMonthVisible(to) ? to : from
    }
    if (type === 'multi' && (selectedValue as Multi).length > 0) {
      return (selectedValue as Multi)[0]
    }
    return null
  }

  // A week is always selected as a whole, so one disabled day disables it
  const isDaySelectable = React.useCallback(
    (day: Day): boolean => {
      const isSelectable = (date: Day) =>
        isDateSelectable(date, {
          minDate,
          maxDate,
          disabledDates,
          isDateDisabled,
          calendarSystem
        })

      if (!isSelectable(day)) return false
      if (type !== 'week') return true

      const { from, to } = getWeekBounds(day, calendarSystem, weekStart)
      return getDaysInRange({ from, to }, calendarSystem).every(
        ({ year, month, day }) => isSelectable({ year, month, day })
      )
    },
    [
      minDate,
      maxDate,
      disabledDates,
      isDateDisabled,
      calendarSystem,
      type,
      weekStart
    ]
  )

  // Focus management
  const {
    focusedDate,
    setFocusedDate,
    syncFocusedDate,
    requestFocus,
    getCellRef,
    focusDate
  } = useFocusManagement({
    initialDate: displayMonth,
    selectedDate: getSelectedDate(),
    // The selected date of a week depends on the displayed month, its start doesn't
    selectionStart:
      type === 'week' ? (selectedValue as Week | null)?.from : undefined,
    // The first of multiple dates says nothing about the last picked one
    followSelection: type !== 'multi',
    // A week starts before the clicked day, and the keyboard continues from it
    isInSelection: (day) =>
      type === 'week' &&
      isDaySelected(day, selectedValue, type, calendarSystem),
    autoFocus
  })

  // Clicking a day of another month doesn't always display that month
  const clickedRef = useRef<{ day: Day; displayMonth: Day } | null>(null)

  // Sync focused date when displayMonth changes (e.g., after month navigation).
  // A layout effect, so a requested focus never goes to the old date first: the
  // new month can show it too, as a day of another month.
  useIsomorphicLayoutEffect(() => {
    const clicked = clickedRef.current
    if (
      clicked?.day === focusedDate &&
      isSameMonth(clicked.displayMonth, displayMonth)
    ) {
      return
    }
    // If focused date is not in a displayed month, adjust it
    if (!isMonthVisible(focusedDate)) {
      syncFocusedDate(
        getFocusableDay(
          { ...displayMonth, day: focusedDate.day },
          calendarSystem,
          isDaySelectable
        )
      )
    }
  }, [
    displayMonth,
    focusedDate,
    isMonthVisible,
    isDaySelectable,
    calendarSystem,
    syncFocusedDate
  ]) // Only when month/year changes

  // Picking a day of another month can display that month, which removes the
  // focused button. Only the render right after picking counts, and the focus
  // stays where it is when it already moved somewhere else.
  const pickedInMonthRef = useRef<Day | null>(null)
  useIsomorphicLayoutEffect(() => {
    const pickedInMonth = pickedInMonthRef.current
    pickedInMonthRef.current = null
    if (!pickedInMonth || isSameMonth(pickedInMonth, displayMonth)) return

    const active = getActiveElement()
    const isFocusLost = !active || active === document.body
    if (isFocusLost && isMonthVisible(focusedDate)) focusDate(focusedDate)
  })

  // Wrapper for onGoToToday that also updates focused date
  const handleGoToToday = React.useCallback(() => {
    if (onGoToToday) {
      onGoToToday()
    }
    // Update focused date to today
    const today = getToday(calendarSystem)
    setFocusedDate(today)
  }, [onGoToToday, calendarSystem, setFocusedDate])

  // Picking a day never sets a time. Drop the 00:00 that date math leaves on
  // focused days and week bounds, so the selected time can be kept.
  const selectDay = React.useCallback(
    ({ year, month, day }: Day) => {
      pickedInMonthRef.current = displayMonth
      onDateSelect({ year, month, day })
    },
    [onDateSelect, displayMonth]
  )

  // Changing the month replaces the focused day, so focus the new one
  const navigateMonthByKeyboard = React.useCallback(
    (direction: 'prev' | 'next') => {
      requestFocus()
      onMonthNavigate(direction)
    },
    [requestFocus, onMonthNavigate]
  )

  // Keyboard navigation
  useKeyboardNavigation({
    focusedDate,
    calendarSystem,
    direction: translations.direction,
    type,
    containerRef: gridElementRef,
    enabled: true,
    onFocusedDateChange: setFocusedDate,
    onDateSelect: selectDay,
    onGoToToday: handleGoToToday,
    onMonthNavigate: navigateMonthByKeyboard,
    getMonthOffset,
    isDateSelectable: isDaySelectable
  })

  // Only one grid can be reached with Tab: the one with the focused day
  const activeMonthIndex = Math.max(
    0,
    monthsToDisplay.findIndex((month) => isSameMonth(month, focusedDate))
  )

  // The mouse keeps the focus on the button, also when an earlier key press
  // still waits for a day to focus
  const navigateMonthByMouse = (direction: 'prev' | 'next') => {
    requestFocus(false)
    onMonthNavigate(direction)
  }

  // Render a single month grid
  const renderMonthGrid = (
    month: Day,
    grid: ReturnType<typeof generateCalendarGrid>,
    monthIndex: number
  ) => {
    const monthLabel = monthNames[month.month - 1]
    const yearLabel = formatNumber(month.year, translations.numbers)

    return (
      <div
        key={`month-${month.year}-${month.month}`}
        className={`calendar-month-container ${numberOfMonths > 1 ? 'calendar-month-multi' : ''}`}
      >
        {/* Month header for multiple months */}
        {numberOfMonths > 1 && (
          <div className='calendar-month-header'>
            <span className='calendar-month-title'>
              {monthLabel} {yearLabel}
            </span>
          </div>
        )}

        {/* Day names - only show for first month or each month in multi-month view */}
        {(monthIndex === 0 || numberOfMonths > 1) && (
          <div className='calendar-day-names' role='row'>
            {dayNames.map((name, index) => {
              const weekendConfig = getWeekendConfig(calendarSystem, weekStart)
              const isWeekendDay = showWeekend && weekendConfig.isWeekend(index)

              const dayNameClassNames = [
                'calendar-day-name',
                isWeekendDay && 'calendar-weekend'
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <div
                  key={`day-name-${monthIndex}-${index}-${name}`}
                  className={dayNameClassNames}
                  role='columnheader'
                  aria-label={name}
                >
                  {name}
                </div>
              )
            })}
          </div>
        )}

        {/* Calendar grid */}
        <div
          className={`calendar-grid ${daysClass || ''}`}
          role='grid'
          aria-label={`${monthLabel} ${yearLabel}`}
          aria-activedescendant={
            monthIndex === activeMonthIndex && !isHydrating
              ? getDayId(focusedDate)
              : undefined
          }
          tabIndex={monthIndex === activeMonthIndex ? 0 : -1}
        >
          {grid
            .filter((week) => {
              // Filter out weeks where all days are from other months
              const hasCurrentMonthDay = week.some((day) => day.isCurrentMonth)
              return hasCurrentMonthDay
            })
            .map((week, weekIndex) => {
              const hasOtherMonth = week.some((day) => !day.isCurrentMonth)
              const weekClassNames = [
                'calendar-week',
                hasOtherMonth && 'calendar-week-other-month'
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <div
                  key={`${hydrationKey}-${weekIndex}`}
                  className={weekClassNames}
                  role='row'
                >
                  {week.map((calendarDay, dayIndex) => {
                    const day: Day = calendarDay.dayObject

                    // Hide days from other months when displaying multiple months
                    const isOtherMonth = !calendarDay.isCurrentMonth
                    if (numberOfMonths > 1 && isOtherMonth) {
                      // Render empty cell to maintain grid structure
                      return (
                        <div
                          key={`${weekIndex}-${dayIndex}-empty`}
                          className='calendar-day calendar-day-empty'
                          role='gridcell'
                          aria-hidden='true'
                        />
                      )
                    }

                    const isSelected = isDaySelected(
                      day,
                      selectedValue,
                      type,
                      calendarSystem
                    )
                    const isInRange = isDayInRange(
                      day,
                      selectedValue,
                      type,
                      calendarSystem
                    )
                    const isStart = isRangeStart(day, selectedValue, type)
                    const isEnd = isRangeEnd(day, selectedValue, type)
                    const isSelectable = isDaySelectable(day)
                    const isToday = calendarDay.isToday && !isHydrating

                    // Calculate if this day is a weekend
                    const weekendConfig = getWeekendConfig(
                      calendarSystem,
                      weekStart
                    )
                    const isWeekend =
                      showWeekend && weekendConfig.isWeekend(dayIndex)

                    // Determine if this is from previous month or next month
                    const isPrevMonth =
                      isOtherMonth &&
                      (calendarDay.year < month.year ||
                        (calendarDay.year === month.year &&
                          calendarDay.month < month.month))
                    const isNextMonth =
                      isOtherMonth &&
                      (calendarDay.year > month.year ||
                        (calendarDay.year === month.year &&
                          calendarDay.month > month.month))

                    // Last day of previous month: previous month day where next day is current month
                    const isLastDayOfPrevMonth =
                      isPrevMonth &&
                      dayIndex < 6 &&
                      week[dayIndex + 1].isCurrentMonth

                    // First day of next month: next month day where previous day is current month
                    const isFirstDayOfNextMonth =
                      isNextMonth &&
                      dayIndex > 0 &&
                      week[dayIndex - 1].isCurrentMonth

                    const classNames = [
                      'calendar-day',
                      isOtherMonth && 'calendar-day-other-month',
                      isFirstDayOfNextMonth && 'calendar-day-other-month-first',
                      isLastDayOfPrevMonth && 'calendar-day-other-month-last',
                      isToday && 'calendar-day-today',
                      isSelected && 'calendar-day-selected',
                      isSelected &&
                        enlargeSelectedDay &&
                        'calendar-day-selected-enlarged',
                      isInRange && 'calendar-day-in-range',
                      isStart && 'calendar-day-range-start',
                      isEnd && 'calendar-day-range-end',
                      !isSelectable && 'calendar-day-disabled',
                      isWeekend && 'calendar-day-weekend'
                    ]
                      .filter(Boolean)
                      .join(' ')

                    const handleClick = () => {
                      if (isSelectable) {
                        // The keyboard continues from the clicked day
                        clickedRef.current = { day, displayMonth }
                        syncFocusedDate(day)
                        // For a week, the state selects all days of its week
                        selectDay(day)
                      }
                    }

                    // Check if this date is focused
                    const isFocused =
                      !isHydrating &&
                      focusedDate.year === day.year &&
                      focusedDate.month === day.month &&
                      focusedDate.day === day.day

                    // Create accessible label
                    const dayLabel = formatNumber(
                      calendarDay.day,
                      translations.numbers
                    )

                    const monthLabel = monthNames[day.month - 1]
                    const yearLabel = formatNumber(
                      day.year,
                      translations.numbers
                    )

                    const ariaLabel = `${dayLabel} ${monthLabel} ${yearLabel}`
                    const todayLabel = translations.labels.today
                    const fullAriaLabel = isToday
                      ? `${ariaLabel}, ${todayLabel}`
                      : ariaLabel

                    const gregorianDay =
                      showGregorianDays && calendarSystem === 'jalali'
                        ? jalaliToGregorian(day)
                        : null

                    return (
                      <button
                        key={`${weekIndex}-${dayIndex}-${day.year}-${day.month}-${day.day}`}
                        ref={getCellRef(day)}
                        id={getDayId(day)}
                        type='button'
                        role='gridcell'
                        onClick={handleClick}
                        disabled={!isSelectable}
                        className={classNames}
                        aria-label={fullAriaLabel}
                        title={
                          gregorianDay ? dayToString(gregorianDay) : undefined
                        }
                        aria-selected={isSelected || isStart}
                        aria-disabled={!isSelectable}
                        aria-current={isToday ? 'date' : undefined}
                        tabIndex={isFocused ? 0 : -1}
                      >
                        {formatNumber(calendarDay.day, translations.numbers)}
                        {gregorianDay && (
                          <span className='calendar-day-gregorian'>
                            {gregorianDay.day}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )
            })}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`calendar-core ${numberOfMonths > 1 ? 'calendar-core-multi-months' : ''}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      {/* Header - only show for single month or show range for multiple months */}
      <CalendarHeader
        displayMonth={displayMonth}
        calendarSystem={calendarSystem}
        translations={translations}
        customization={customization}
        onPrevious={() => navigateMonthByMouse('prev')}
        onNext={() => navigateMonthByMouse('next')}
        onMonthClick={() => onViewChange('months')}
        onYearClick={() => onViewChange('years')}
        showMonth={numberOfMonths === 1}
      />

      {/* Multiple months container */}
      <div
        ref={gridRef}
        className={`calendar-months-wrapper ${numberOfMonths > 1 ? 'calendar-months-multi' : ''}`}
      >
        {monthsToDisplay.map((month, index) =>
          renderMonthGrid(month, calendarGrids[index], index)
        )}
      </div>

      {/* Footer */}
      {(todayBtn ||
        (withTime && type !== 'multi' && onTimeChange) ||
        (presetRanges && type === 'range')) && (
        <div key={hydrationKey} className='calendar-footer'>
          {/* Time Selector - Only for single, range, and week modes, not multi */}
          {withTime && type !== 'multi' && onTimeChange && (
            <div className='calendar-time-selector'>
              {type === 'single' ? (
                <TimeSelector
                  day={selectedValue as Day | null}
                  timeFormat={effectiveTimeFormat}
                  timePicker={timePicker}
                  translations={translations}
                  disabled={!selectedValue}
                  onTimeChange={(hour, minute) => {
                    const day = selectedValue as Day | null
                    if (day) {
                      onTimeChange(day, hour, minute)
                    }
                  }}
                />
              ) : type === 'range' ? (
                <div className='calendar-time-selector-range'>
                  <TimeSelector
                    day={(selectedValue as Range | null)?.from || null}
                    timeFormat={effectiveTimeFormat}
                    timePicker={timePicker}
                    translations={translations}
                    label={translations.labels.timeFrom}
                    disabled={!(selectedValue as Range | null)?.from}
                    onTimeChange={(hour, minute) => {
                      const range = selectedValue as Range | null
                      if (range?.from) {
                        onTimeChange(range.from, hour, minute, 'from')
                      }
                    }}
                  />
                  <TimeSelector
                    day={(selectedValue as Range | null)?.to || null}
                    timeFormat={effectiveTimeFormat}
                    timePicker={timePicker}
                    translations={translations}
                    label={translations.labels.timeTo}
                    disabled={!(selectedValue as Range | null)?.to}
                    onTimeChange={(hour, minute) => {
                      const range = selectedValue as Range | null
                      if (range?.to) {
                        onTimeChange(range.to, hour, minute, 'to')
                      }
                    }}
                  />
                </div>
              ) : type === 'week' ? (
                <div className='calendar-time-selector-range'>
                  <TimeSelector
                    day={(selectedValue as Week | null)?.from || null}
                    timeFormat={effectiveTimeFormat}
                    timePicker={timePicker}
                    translations={translations}
                    label={translations.labels.timeFrom}
                    disabled={!(selectedValue as Week | null)?.from}
                    onTimeChange={(hour, minute) => {
                      const week = selectedValue as Week | null
                      if (week?.from) {
                        onTimeChange(week.from, hour, minute, 'from')
                      }
                    }}
                  />
                  <TimeSelector
                    day={(selectedValue as Week | null)?.to || null}
                    timeFormat={effectiveTimeFormat}
                    timePicker={timePicker}
                    translations={translations}
                    label={translations.labels.timeTo}
                    disabled={!(selectedValue as Week | null)?.to}
                    onTimeChange={(hour, minute) => {
                      const week = selectedValue as Week | null
                      if (week?.to) {
                        onTimeChange(week.to, hour, minute, 'to')
                      }
                    }}
                  />
                </div>
              ) : null}
            </div>
          )}

          {/* Preset Range Buttons - Only for range mode */}
          {presetRanges && type === 'range' && (
            <div className='calendar-preset-ranges'>
              {getPresetRangesFromConfig(
                presetRanges,
                calendarSystem,
                translations.presetRanges,
                maxDate
              ).map((preset, index) => {
                const currentRange = selectedValue as Range | null
                const isActive = isPresetRangeActive(
                  preset.range,
                  currentRange,
                  calendarSystem
                )
                return (
                  <button
                    key={
                      preset.value === 'custom'
                        ? `custom-${index}`
                        : preset.value
                    }
                    type='button'
                    disabled={
                      !isDaySelectable(preset.range.from) ||
                      (!!preset.range.to && !isDaySelectable(preset.range.to))
                    }
                    onClick={() => {
                      if (onPresetRangeSelect) {
                        onPresetRangeSelect(preset.range)
                      }
                    }}
                    className={`calendar-preset-btn ${
                      isActive ? 'calendar-preset-btn-active' : ''
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          )}

          {/* Today Button */}
          {todayBtn && (
            <button
              type='button'
              onClick={() => {
                if (onGoToToday) {
                  onGoToToday()
                }
              }}
              className='calendar-today-btn'
            >
              {translations.labels.today}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// 🟢 Memoize component to prevent unnecessary re-renders
export const CalendarGridView = React.memo(
  CalendarGridViewInner,
  (prevProps, nextProps) => {
    // Return TRUE if props are equal (skip re-render)
    return (
      prevProps.selectedValue === nextProps.selectedValue &&
      prevProps.displayMonth === nextProps.displayMonth &&
      prevProps.calendarSystem === nextProps.calendarSystem &&
      prevProps.locale === nextProps.locale &&
      prevProps.translations === nextProps.translations &&
      prevProps.type === nextProps.type &&
      prevProps.withTime === nextProps.withTime &&
      prevProps.dateFormat === nextProps.dateFormat &&
      prevProps.timeFormat === nextProps.timeFormat &&
      prevProps.timePicker === nextProps.timePicker &&
      prevProps.showWeekend === nextProps.showWeekend &&
      prevProps.weekStart === nextProps.weekStart &&
      prevProps.todayBtn === nextProps.todayBtn &&
      prevProps.enlargeSelectedDay === nextProps.enlargeSelectedDay &&
      prevProps.showGregorianDays === nextProps.showGregorianDays &&
      prevProps.numberOfMonths === nextProps.numberOfMonths &&
      prevProps.autoFocus === nextProps.autoFocus &&
      prevProps.constraints === nextProps.constraints &&
      prevProps.customization === nextProps.customization &&
      prevProps.presetRanges === nextProps.presetRanges &&
      prevProps.onDateSelect === nextProps.onDateSelect &&
      prevProps.onTimeChange === nextProps.onTimeChange &&
      prevProps.onMonthNavigate === nextProps.onMonthNavigate &&
      prevProps.onViewChange === nextProps.onViewChange &&
      prevProps.onGoToToday === nextProps.onGoToToday &&
      prevProps.onPresetRangeSelect === nextProps.onPresetRangeSelect
    )
  }
)

CalendarGridView.displayName = 'CalendarGridView'
