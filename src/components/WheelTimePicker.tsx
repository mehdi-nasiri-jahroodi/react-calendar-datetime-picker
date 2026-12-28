/**
 * Wheel Time Picker Component
 * Selects the time with scrolling wheels. Give it to the timePicker prop.
 */

import React from 'react'
import type { TimePickerProps } from '../types/calendar'
import { WHEEL_HEIGHT, WHEEL_ITEM_HEIGHT } from '../utils/wheel-motion'
import { WheelColumn } from './WheelColumn'

export const WheelTimePicker: React.FC<TimePickerProps> = (props) => {
  const { columns, label, disabled } = props

  return (
    <div
      className='time-wheel'
      role={label ? 'group' : undefined}
      aria-label={label}
      style={{ height: WHEEL_HEIGHT }}
    >
      <div className='time-wheel-bar' style={{ height: WHEEL_ITEM_HEIGHT }} />
      {columns.map(({ name, ...column }) => (
        <WheelColumn
          key={name}
          className={`time-wheel-${name}`}
          loop={name !== 'ampm'}
          disabled={disabled}
          {...column}
        />
      ))}
    </div>
  )
}

WheelTimePicker.displayName = 'WheelTimePicker'
