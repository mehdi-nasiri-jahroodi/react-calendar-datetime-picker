/**
 * Time Selector Component
 * Allows users to select hour and minute values
 */

import React, { useEffect, useReducer, useRef } from 'react'
import type { Day, CalendarTranslations } from '../types'
import type { TimeColumn, TimePickerProps } from '../types/calendar'
import { toPersianNumeral } from '../utils/formatting'

// 🟢 Pre-computed static arrays to avoid recreation on every render
const HOUR_OPTIONS_24 = Array.from({ length: 24 }, (_, i) => i)
const HOUR_OPTIONS_12 = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => i)

export interface TimeSelectorProps {
  /** Current day value */
  day: Day | null
  /** Time format: '12' for 12-hour format, '24' for 24-hour format */
  timeFormat: '12' | '24'
  /** Selects the time, instead of the dropdowns */
  timePicker?: React.ComponentType<TimePickerProps>
  /** Translation object */
  translations: CalendarTranslations
  /** Label for the time selector */
  label?: string
  /** Whether the time selector is disabled */
  disabled?: boolean
  /** Callback when time changes */
  onTimeChange: (hour: number, minute: number) => void
}

const TimeSelectorInner: React.FC<TimeSelectorProps> = (props) => {
  const {
    day,
    timeFormat,
    timePicker: TimePicker,
    translations,
    label,
    disabled = false,
    onTimeChange
  } = props

  // Get current hour and minute, default to 0 if not set
  const currentHour = day?.hour ?? 0
  const currentMinute = day?.minute ?? 0

  // For 12-hour format, convert to 12-hour display (1-12) and track AM/PM
  const is24Hour = timeFormat === '24'
  const displayHour = is24Hour
    ? currentHour
    : currentHour === 0
      ? 12
      : currentHour > 12
        ? currentHour - 12
        : currentHour
  const isPM = !is24Hour && currentHour >= 12

  // 🟢 Use pre-computed static arrays instead of creating on every render
  const hourOptions = is24Hour ? HOUR_OPTIONS_24 : HOUR_OPTIONS_12
  const minuteOptions = MINUTE_OPTIONS

  // Two parts can change before the next render, such as two wheels that stop
  // together. The second change has to start from the first one.
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  const latest = useRef({ hour: currentHour, minute: currentMinute })
  useEffect(() => {
    latest.current = { hour: currentHour, minute: currentMinute }
  })

  const changeTime = (hour: number, minute: number) => {
    latest.current = { hour, minute }
    onTimeChange(hour, minute)
    // Also when the change is rejected, so the next one starts from the real time
    rerender()
  }

  const handleHourChange = (selectedDisplayHour: number) => {
    const { hour, minute } = latest.current
    changeTime(
      is24Hour
        ? selectedDisplayHour
        : (selectedDisplayHour % 12) + (hour >= 12 ? 12 : 0),
      minute
    )
  }

  const handleMinuteChange = (newMinute: number) => {
    changeTime(latest.current.hour, newMinute)
  }

  const handleAMPMChange = (newIsPM: boolean) => {
    const { hour, minute } = latest.current
    changeTime((hour % 12) + (newIsPM ? 12 : 0), minute)
  }

  const formatNumber = (num: number): string => {
    const str = num.toString().padStart(2, '0')
    return translations.numbers === 'persian' ? toPersianNumeral(str) : str
  }

  if (TimePicker) {
    const toOption = (num: number) => ({ value: num, label: formatNumber(num) })
    const columns: TimeColumn[] = [
      {
        name: 'hour',
        label: translations.labels.hour ?? '',
        options: hourOptions.map(toOption),
        value: displayHour,
        onChange: handleHourChange
      },
      {
        name: 'minute',
        label: translations.labels.minute ?? '',
        options: minuteOptions.map(toOption),
        value: currentMinute,
        onChange: handleMinuteChange
      },
      ...(is24Hour
        ? []
        : [
            {
              name: 'ampm' as const,
              label: translations.labels.amPm ?? '',
              options: [
                { value: 0, label: translations.labels.am ?? 'AM' },
                { value: 1, label: translations.labels.pm ?? 'PM' }
              ],
              value: isPM ? 1 : 0,
              onChange: (half: number) => handleAMPMChange(half === 1)
            }
          ])
    ]

    return (
      <div
        className={`time-selector ${disabled ? 'time-selector-disabled' : ''}`}
      >
        {label && <span className='time-selector-label'>{label}</span>}
        <TimePicker
          columns={columns}
          hour={currentHour}
          minute={currentMinute}
          onTimeChange={changeTime}
          label={label}
          disabled={disabled}
        />
      </div>
    )
  }

  return (
    <div
      className={`time-selector ${disabled ? 'time-selector-disabled' : ''}`}
    >
      {label && <label className='time-selector-label'>{label}</label>}
      <div className='time-selector-inputs'>
        {/* Hour selector */}
        <select
          className='time-selector-hour'
          value={displayHour}
          onChange={(e) => handleHourChange(parseInt(e.target.value, 10))}
          disabled={disabled}
          aria-label={translations.labels.hour}
        >
          {hourOptions.map((hour) => (
            <option key={hour} value={hour}>
              {formatNumber(hour)}
            </option>
          ))}
        </select>

        <span className='time-selector-separator'>:</span>

        {/* Minute selector */}
        <select
          className='time-selector-minute'
          value={currentMinute}
          onChange={(e) => handleMinuteChange(parseInt(e.target.value, 10))}
          disabled={disabled}
          aria-label={translations.labels.minute}
        >
          {minuteOptions.map((minute) => (
            <option key={minute} value={minute}>
              {formatNumber(minute)}
            </option>
          ))}
        </select>

        {/* AM/PM selector (only for 12-hour format) */}
        {!is24Hour && (
          <select
            className='time-selector-ampm'
            value={isPM ? 'PM' : 'AM'}
            onChange={(e) => handleAMPMChange(e.target.value === 'PM')}
            disabled={disabled}
            aria-label={translations.labels.amPm}
          >
            <option value='AM'>{translations.labels.am}</option>
            <option value='PM'>{translations.labels.pm}</option>
          </select>
        )}
      </div>
    </div>
  )
}

// 🟢 Memoize component to prevent unnecessary re-renders
export const TimeSelector = React.memo(
  TimeSelectorInner,
  (prevProps, nextProps) => {
    // Return TRUE if props are equal (skip re-render)
    // Return FALSE if props differ (re-render needed)
    return (
      prevProps.day === nextProps.day &&
      prevProps.timeFormat === nextProps.timeFormat &&
      prevProps.timePicker === nextProps.timePicker &&
      prevProps.translations === nextProps.translations &&
      prevProps.label === nextProps.label &&
      prevProps.disabled === nextProps.disabled &&
      prevProps.onTimeChange === nextProps.onTimeChange
    )
  }
)

TimeSelector.displayName = 'TimeSelector'
