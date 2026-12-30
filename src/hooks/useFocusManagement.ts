/**
 * Focus Management Hook
 * Manages focus state for calendar date grid
 */

import { useState, useCallback, useRef, useEffect } from 'react'
import type { Day } from '../types'

/**
 * Focus an element without moving the page. Stacked months in a picker scroll
 * on their own, so only that container scrolls to the element.
 */
const focusInCalendar = (element: HTMLElement) => {
  element.focus({ preventScroll: true })

  const container = element.closest('.calendar-months-wrapper')
  if (!container || container.scrollHeight <= container.clientHeight) return
  const { top, bottom } = element.getBoundingClientRect()
  const visible = container.getBoundingClientRect()
  if (top < visible.top) {
    container.scrollTop -= visible.top - top
  } else if (bottom > visible.bottom) {
    container.scrollTop += bottom - visible.bottom
  }
}

export interface UseFocusManagementOptions {
  /** Initial focused date */
  initialDate: Day
  /** Currently selected date */
  selectedDate?: Day | null
  /**
   * Move the focused date when the selected date changes
   * @default true
   */
  followSelection?: boolean
  /**
   * The day that tells whether the selection changed
   * @default selectedDate
   */
  selectionStart?: Day | null
  /** The focus stays on a day of the new selection, such as the clicked one */
  isInSelection?: (date: Day) => boolean
  /** Move the browser focus to the focused date on mount */
  autoFocus?: boolean
}

export interface UseFocusManagementReturn {
  /** Currently focused date */
  focusedDate: Day
  /** Set the focused date and move the browser focus to it */
  setFocusedDate: (date: Day) => void
  /** Set the focused date without taking the browser focus */
  syncFocusedDate: (date: Day) => void
  /** Move the browser focus the next time the focused date changes, or not */
  requestFocus: (enabled?: boolean) => void
  /** Reset focus to selected date or initial date */
  resetFocus: () => void
  /** Get ref callback for a date cell */
  getCellRef: (date: Day) => (element: HTMLButtonElement | null) => void
  /** Focus a specific date cell */
  focusDate: (date: Day) => void
}

/**
 * Custom hook for managing focus in calendar
 */
export const useFocusManagement = (
  options: UseFocusManagementOptions
): UseFocusManagementReturn => {
  const {
    initialDate,
    selectedDate,
    selectionStart = selectedDate,
    followSelection = true,
    isInSelection,
    autoFocus = false
  } = options

  // Use selected date as initial focus if available
  const [focusedDate, syncFocusedDate] = useState<Day>(
    selectedDate || initialDate
  )

  // Only take the browser focus when the user asked for it, so a calendar on a
  // page doesn't take it away from other elements
  const focusRequestedRef = useRef(autoFocus)
  const [focusRequestId, setFocusRequestId] = useState(0)

  const requestFocus = useCallback((enabled = true) => {
    focusRequestedRef.current = enabled
    if (enabled) {
      setFocusRequestId((id) => id + 1)
    }
  }, [])

  const setFocusedDate = useCallback(
    (date: Day) => {
      requestFocus()
      syncFocusedDate(date)
    },
    [requestFocus]
  )

  // Store refs to all date cells
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  /**
   * Generate unique key for a date
   */
  const getDateKey = useCallback((date: Day): string => {
    return `${date.year}-${date.month}-${date.day}`
  }, [])

  /**
   * Get ref callback for a date cell
   */
  const getCellRef = useCallback(
    (date: Day) => (element: HTMLButtonElement | null) => {
      const key = getDateKey(date)
      if (element) {
        cellRefs.current.set(key, element)
      } else {
        cellRefs.current.delete(key)
      }
    },
    [getDateKey]
  )

  /**
   * Focus a specific date cell
   */
  const focusDate = useCallback(
    (date: Day) => {
      const key = getDateKey(date)
      const element = cellRefs.current.get(key)
      if (element) {
        focusInCalendar(element)
      }
    },
    [getDateKey]
  )

  /**
   * Reset focus to selected date or initial date
   */
  const resetFocus = useCallback(() => {
    const newFocus = selectedDate || initialDate
    setFocusedDate(newFocus)
    focusDate(newFocus)
  }, [selectedDate, initialDate, focusDate, setFocusedDate])

  /**
   * Update focused date when selected date changes. Compare the day, because
   * the start of a range can be a new object when only its end was picked.
   */
  const selectedKey = selectionStart ? getDateKey(selectionStart) : null
  const prevSelectedKeyRef = useRef(selectedKey)
  useEffect(() => {
    if (selectedKey === prevSelectedKeyRef.current) return
    prevSelectedKeyRef.current = selectedKey
    // The clicked day is already focused, also when it is a new object
    const isFocused =
      !!selectedDate && getDateKey(selectedDate) === getDateKey(focusedDate)
    if (
      selectedDate &&
      followSelection &&
      !isFocused &&
      !isInSelection?.(focusedDate)
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      syncFocusedDate(selectedDate)
    }
  }, [
    selectedKey,
    selectedDate,
    followSelection,
    isInSelection,
    focusedDate,
    getDateKey
  ])

  /**
   * Focus the focused date cell when it changes, if requested
   */
  useEffect(() => {
    if (!focusRequestedRef.current) return

    const key = getDateKey(focusedDate)
    const element = cellRefs.current.get(key)

    if (element) {
      // Use a small delay to ensure DOM is ready after re-renders
      const timeoutId = setTimeout(() => {
        if (!focusRequestedRef.current) return
        focusRequestedRef.current = false
        // Disabled days can't be focused. Their grid also handles the keyboard.
        const target = element.disabled
          ? element.closest<HTMLElement>('[role="grid"]')
          : element
        if (target) focusInCalendar(target)
      }, 0)

      return () => clearTimeout(timeoutId)
    }
  }, [focusedDate, focusRequestId, getDateKey])

  return {
    focusedDate,
    setFocusedDate,
    syncFocusedDate,
    requestFocus,
    resetFocus,
    getCellRef,
    focusDate
  }
}
