/**
 * Month Selection View Component
 * Displays months for selection
 */

import React, { useRef } from 'react'
import type { Day, CalendarLocale, CalendarTranslations } from '../types'
import type { CalendarCustomization, CalendarUILocale } from '../types/calendar'
import { formatNumber } from '../utils/formatting'
import { CalendarHeader } from './CalendarHeader'
import { useFocusCurrentItem } from '../hooks'

export interface MonthViewProps {
  /** Currently displayed month */
  displayMonth: Day
  /** Calendar system */
  calendarSystem: CalendarLocale
  /** Locale for internationalization */
  locale: CalendarUILocale
  /** Translation object */
  translations: CalendarTranslations
  /** Customization options */
  customization?: CalendarCustomization
  /** Callback when month is selected */
  onMonthSelect: (month: number) => void
  /** Callback when view changes */
  onViewChange: (view: 'calendar' | 'years') => void
}

const MonthViewInner: React.FC<MonthViewProps> = (props) => {
  const {
    displayMonth,
    calendarSystem,
    locale: _locale,
    translations,
    customization = {},
    onMonthSelect,
    onViewChange
  } = props

  const { classes = {} } = customization
  const { months: monthsClass } = classes

  const isRTL = translations.direction === 'rtl'
  const monthNames = translations.months

  const gridRef = useRef<HTMLDivElement>(null)
  useFocusCurrentItem(gridRef)

  return (
    <div className='calendar-core' dir={isRTL ? 'rtl' : 'ltr'}>
      <CalendarHeader
        displayMonth={displayMonth}
        calendarSystem={calendarSystem}
        translations={translations}
        customization={customization}
        onPrevious={() => onViewChange('calendar')}
        onNext={() => onViewChange('years')}
        onMonthClick={() => onViewChange('calendar')}
        onYearClick={() => onViewChange('years')}
      />

      <div
        ref={gridRef}
        className={`calendar-months ${monthsClass || ''}`}
        role='grid'
        aria-label={translations.labels.selectMonth}
      >
        {monthNames.map((monthName, index) => {
          const month = index + 1
          const isCurrentMonth = month === displayMonth.month
          // Some languages already have the number in the name, such as 1월
          const hasNumber = /\d/.test(monthName)

          const classNames = [
            'calendar-month-item',
            isCurrentMonth && 'calendar-month-current'
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={month}
              type='button'
              role='gridcell'
              onClick={() => {
                onMonthSelect(month)
                onViewChange('calendar')
              }}
              className={classNames}
              aria-label={monthName}
              aria-selected={isCurrentMonth}
              aria-current={isCurrentMonth ? 'date' : undefined}
            >
              {!hasNumber && (
                <>
                  <span className='calendar-month-number'>
                    {formatNumber(month, translations.numbers)}.
                  </span>{' '}
                </>
              )}
              {monthName}
            </button>
          )
        })}
      </div>
    </div>
  )
}

// 🟢 Memoize component to prevent unnecessary re-renders
export const MonthView = React.memo(MonthViewInner, (prevProps, nextProps) => {
  return (
    prevProps.displayMonth === nextProps.displayMonth &&
    prevProps.calendarSystem === nextProps.calendarSystem &&
    prevProps.locale === nextProps.locale &&
    prevProps.translations === nextProps.translations &&
    prevProps.customization === nextProps.customization &&
    prevProps.onMonthSelect === nextProps.onMonthSelect &&
    prevProps.onViewChange === nextProps.onViewChange
  )
})

MonthView.displayName = 'MonthView'
