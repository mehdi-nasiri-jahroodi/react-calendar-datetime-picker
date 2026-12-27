/**
 * Keyboard Navigation Hook
 * Handles arrow key navigation, keyboard shortcuts, and date selection
 */

import { useEffect, useCallback, useRef, RefObject } from 'react'
import type { Day, CalendarLocale, CalendarType } from '../types'
import { dateToDay } from '../utils/date-conversion'
import { toGregorian, jalaaliMonthLength } from 'jalaali-js'

export interface UseKeyboardNavigationOptions {
  /** Currently focused date */
  focusedDate: Day
  /** Calendar system */
  calendarSystem: CalendarLocale
  /** Text direction, decides where the left and right arrows go */
  direction?: 'ltr' | 'rtl'
  /** Calendar selection type */
  type: CalendarType
  /** Container ref to scope keyboard events */
  containerRef: RefObject<HTMLElement>
  /** Whether keyboard navigation is enabled */
  enabled?: boolean
  /** Callback when focused date changes */
  onFocusedDateChange: (date: Day) => void
  /** Callback when date should be selected */
  onDateSelect: (date: Day) => void
  /** Callback to navigate to today */
  onGoToToday?: () => void
  /** Callback to change month */
  onMonthNavigate?: (direction: 'prev' | 'next') => void
  /**
   * Get how many months to navigate until a date is displayed: 0 when it already
   * is, negative for earlier months
   */
  getMonthOffset?: (date: Day) => number
  /** Callback to validate if date is selectable */
  isDateSelectable?: (date: Day) => boolean
}

// How far the arrow keys look for a selectable date
const MAX_DAYS_TO_SKIP = 366

/**
 * Add days to a date
 */
const addDays = (
  day: Day,
  daysToAdd: number,
  calendarSystem: CalendarLocale
): Day => {
  // Convert to Gregorian for calculation
  let date: Date
  if (calendarSystem === 'jalali') {
    const greg = toGregorian(day.year, day.month, day.day)
    date = new Date(greg.gy, greg.gm - 1, greg.gd)
  } else {
    date = new Date(day.year, day.month - 1, day.day)
  }

  // Add days
  date.setDate(date.getDate() + daysToAdd)

  // Convert back to the correct locale
  return dateToDay(date, calendarSystem)
}

/**
 * Custom hook for keyboard navigation in calendar
 */
export const useKeyboardNavigation = (
  options: UseKeyboardNavigationOptions
) => {
  const {
    focusedDate,
    calendarSystem,
    direction: textDirection = 'ltr',
    containerRef,
    enabled = true,
    onFocusedDateChange,
    onDateSelect,
    onGoToToday,
    onMonthNavigate,
    getMonthOffset,
    isDateSelectable
  } = options

  const focusedDateRef = useRef(focusedDate)

  // Keep ref in sync
  useEffect(() => {
    focusedDateRef.current = focusedDate
  }, [focusedDate])

  /**
   * Navigate to a new date if it's selectable
   */
  const navigateToDate = useCallback(
    (newDate: Day): boolean => {
      if (isDateSelectable && !isDateSelectable(newDate)) return false
      onFocusedDateChange(newDate)
      return true
    },
    [isDateSelectable, onFocusedDateChange]
  )

  /**
   * Handle arrow key navigation
   */
  const handleArrowNavigation = useCallback(
    (direction: 'up' | 'down' | 'left' | 'right') => {
      const current = focusedDateRef.current
      let daysToAdd = 0

      switch (direction) {
        case 'up':
          daysToAdd = -7
          break
        case 'down':
          daysToAdd = 7
          break
        case 'left':
          daysToAdd = textDirection === 'rtl' ? 1 : -1
          break
        case 'right':
          daysToAdd = textDirection === 'rtl' ? -1 : 1
          break
      }

      // Skip disabled dates. Stay on the current date when there is no other.
      let newDate = addDays(current, daysToAdd, calendarSystem)
      let skippedDays = 0
      while (isDateSelectable && !isDateSelectable(newDate)) {
        skippedDays += Math.abs(daysToAdd)
        if (skippedDays > MAX_DAYS_TO_SKIP) return
        newDate = addDays(newDate, daysToAdd, calendarSystem)
      }

      const monthOffset = getMonthOffset
        ? getMonthOffset(newDate)
        : (newDate.year - current.year) * 12 + newDate.month - current.month

      // The skipped dates can fill whole months
      for (let i = 0; i < Math.abs(monthOffset); i++) {
        onMonthNavigate?.(monthOffset > 0 ? 'next' : 'prev')
      }
      // Change the date in the same update as the month. Otherwise the focus
      // first moves to another day of the new month.
      onFocusedDateChange(newDate)
    },
    [
      calendarSystem,
      textDirection,
      onMonthNavigate,
      getMonthOffset,
      isDateSelectable,
      onFocusedDateChange
    ]
  )

  /**
   * Handle Home/End keys
   */
  const handleHomeEnd = useCallback(
    (key: 'Home' | 'End') => {
      const current = focusedDateRef.current
      let newDate: Day

      if (key === 'Home') {
        // Go to first day of current month
        newDate = { ...current, day: 1 }
      } else {
        // Go to last day of current month
        if (calendarSystem === 'jalali') {
          const lastDay = jalaaliMonthLength(current.year, current.month)
          newDate = { ...current, day: lastDay }
        } else {
          const lastDay = new Date(current.year, current.month, 0).getDate()
          newDate = { ...current, day: lastDay }
        }
      }

      navigateToDate(newDate)
    },
    [calendarSystem, navigateToDate]
  )

  /**
   * Handle PageUp/PageDown keys
   */
  const handlePageUpDown = useCallback(
    (key: 'PageUp' | 'PageDown') => {
      const direction = key === 'PageUp' ? 'prev' : 'next'

      if (onMonthNavigate) {
        onMonthNavigate(direction)
      }

      // Keep the same day if possible, or adjust to last day of month
      const current = focusedDateRef.current
      const monthDelta = key === 'PageUp' ? -1 : 1

      let newMonth = current.month + monthDelta
      let newYear = current.year

      if (newMonth < 1) {
        newMonth = 12
        newYear--
      } else if (newMonth > 12) {
        newMonth = 1
        newYear++
      }

      // Calculate last day of new month
      let lastDayOfNewMonth: number
      if (calendarSystem === 'jalali') {
        lastDayOfNewMonth = jalaaliMonthLength(newYear, newMonth)
      } else {
        lastDayOfNewMonth = new Date(newYear, newMonth, 0).getDate()
      }

      const newDay = Math.min(current.day, lastDayOfNewMonth)
      const newDate: Day = { year: newYear, month: newMonth, day: newDay }

      navigateToDate(newDate)
    },
    [calendarSystem, onMonthNavigate, navigateToDate]
  )

  /**
   * Handle keyboard events
   */
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return

      const { key, shiftKey, ctrlKey, metaKey } = event

      // Ignore if meta key is pressed (but allow Ctrl for month navigation)
      if (metaKey) return

      let handled = false

      // Ctrl+Arrow for month navigation
      if (ctrlKey) {
        switch (key) {
          case 'ArrowRight':
            if (onMonthNavigate) {
              onMonthNavigate('next')
              handled = true
            }
            break
          case 'ArrowLeft':
            if (onMonthNavigate) {
              onMonthNavigate('prev')
              handled = true
            }
            break
        }
        if (handled) {
          event.preventDefault()
          event.stopPropagation()
        }
        return
      }

      switch (key) {
        // Arrow navigation
        case 'ArrowUp':
          handleArrowNavigation('up')
          handled = true
          break
        case 'ArrowDown':
          handleArrowNavigation('down')
          handled = true
          break
        case 'ArrowLeft':
          handleArrowNavigation('left')
          handled = true
          break
        case 'ArrowRight':
          handleArrowNavigation('right')
          handled = true
          break

        // Select date
        case 'Enter':
        case ' ':
        case 'Spacebar': // For older browsers
          if (!isDateSelectable || isDateSelectable(focusedDateRef.current)) {
            onDateSelect(focusedDateRef.current)
          }
          handled = true
          break

        // Home/End
        case 'Home':
          handleHomeEnd('Home')
          handled = true
          break
        case 'End':
          handleHomeEnd('End')
          handled = true
          break

        // PageUp/PageDown
        case 'PageUp':
          handlePageUpDown('PageUp')
          handled = true
          break
        case 'PageDown':
          handlePageUpDown('PageDown')
          handled = true
          break

        // Today shortcut (T or t)
        case 't':
        case 'T':
          if (onGoToToday && !shiftKey) {
            onGoToToday()
            handled = true
          }
          break
      }

      if (handled) {
        event.preventDefault()
        event.stopPropagation()
      }
    },
    [
      enabled,
      handleArrowNavigation,
      handleHomeEnd,
      handlePageUpDown,
      onDateSelect,
      isDateSelectable,
      onGoToToday,
      onMonthNavigate
    ]
  )

  // Attach keyboard event listener
  useEffect(() => {
    const container = containerRef.current
    if (!container || !enabled) return

    container.addEventListener('keydown', handleKeyDown)

    return () => {
      container.removeEventListener('keydown', handleKeyDown)
    }
  }, [containerRef, enabled, handleKeyDown])

  return {
    focusedDate,
    navigateToDate
  }
}
