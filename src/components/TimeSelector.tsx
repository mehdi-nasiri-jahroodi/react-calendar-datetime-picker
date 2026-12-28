/**
 * Time Selector Component
 * Allows users to select hour and minute values
 */

import React from 'react'
import type { Day, CalendarTranslations } from '../types'
import type { TimePickerStyle } from '../types/calendar'
import { toPersianNumeral } from '../utils/formatting'
import { WHEEL_HEIGHT, WHEEL_ITEM_HEIGHT } from '../utils/wheel-motion'
import { WheelColumn } from './WheelColumn'

// 🟢 Pre-computed static arrays to avoid recreation on every render
const HOUR_OPTIONS_24 = Array.from({ length: 24 }, (_, i) => i)
const HOUR_OPTIONS_12 = Array.from({ length: 12 }, (_, i) => i + 1)
const MINUTE_OPTIONS = Array.from({ length: 60 }, (_, i) => i)

export interface TimeSelectorProps {
  /** Current day value */
  day: Day | null
  /** Time format: '12' for 12-hour format, '24' for 24-hour format */
  timeFormat: '12' | '24'
  /** How the time is picked: dropdowns or scrolling wheels */
  timePickerStyle?: TimePickerStyle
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
    timePickerStyle = 'select',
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

  const handleHourChange = (selectedDisplayHour: number) => {
    let newHour: number

    if (is24Hour) {
      newHour = selectedDisplayHour
    } else {
      // Convert 12-hour format back to 24-hour format
      if (selectedDisplayHour === 12) {
        newHour = isPM ? 12 : 0
      } else {
        newHour = isPM ? selectedDisplayHour + 12 : selectedDisplayHour
      }
    }

    onTimeChange(newHour, currentMinute)
  }

  const handleMinuteChange = (newMinute: number) => {
    onTimeChange(currentHour, newMinute)
  }

  const handleAMPMChange = (newIsPM: boolean) => {
    let newHour: number

    if (displayHour === 12) {
      newHour = newIsPM ? 12 : 0
    } else {
      newHour = newIsPM ? displayHour + 12 : displayHour
    }

    onTimeChange(newHour, currentMinute)
  }

  const formatNumber = (num: number): string => {
    const str = num.toString().padStart(2, '0')
    return translations.numbers === 'persian' ? toPersianNumeral(str) : str
  }

  if (timePickerStyle === 'wheel') {
    const toOption = (num: number) => ({ value: num, label: formatNumber(num) })
    return (
      <div
        className={`time-selector ${disabled ? 'time-selector-disabled' : ''}`}
      >
        {label && <span className='time-selector-label'>{label}</span>}
        <div
          className='time-wheel'
          role={label ? 'group' : undefined}
          aria-label={label}
          style={{ height: WHEEL_HEIGHT }}
        >
          <div
            className='time-wheel-bar'
            style={{ height: WHEEL_ITEM_HEIGHT }}
          />
          <WheelColumn
            className='time-wheel-hour'
            options={hourOptions.map(toOption)}
            value={displayHour}
            label={translations.labels.hour ?? ''}
            loop
            disabled={disabled}
            onChange={handleHourChange}
          />
          <WheelColumn
            className='time-wheel-minute'
            options={minuteOptions.map(toOption)}
            value={currentMinute}
            label={translations.labels.minute ?? ''}
            loop
            disabled={disabled}
            onChange={handleMinuteChange}
          />
          {!is24Hour && (
            <WheelColumn
              className='time-wheel-ampm'
              options={[
                { value: 0, label: translations.labels.am ?? 'AM' },
                { value: 1, label: translations.labels.pm ?? 'PM' }
              ]}
              value={isPM ? 1 : 0}
              label={translations.labels.amPm ?? ''}
              disabled={disabled}
              onChange={(half) => handleAMPMChange(half === 1)}
            />
          )}
        </div>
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
      prevProps.timePickerStyle === nextProps.timePickerStyle &&
      prevProps.translations === nextProps.translations &&
      prevProps.label === nextProps.label &&
      prevProps.disabled === nextProps.disabled &&
      prevProps.onTimeChange === nextProps.onTimeChange
    )
  }
)

TimeSelector.displayName = 'TimeSelector'
