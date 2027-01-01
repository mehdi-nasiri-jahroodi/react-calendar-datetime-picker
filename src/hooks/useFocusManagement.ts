/**
 * Focus Management Hook
 * Manages focus state for calendar date grid
 */

import { useState, useCallback, useRef, useEffect, type RefObject } from 'react'
import type { Day } from '../types'
import { isSameMonth } from '../utils/date-comparison'
import { focusInCalendar, isFocusElsewhere } from '../utils/focus'
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect'

export interface FocusRequest {
  /** Only move the focus when another month than this one is displayed */
  unlessMonth?: Day
}

export interface UseFocusManagementOptions {
  /** Initial focused date, in the displayed month */
  initialDate: Day
  /** The days. A request takes no focus from elements outside of it. */
  containerRef?: RefObject<Element | null>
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
  /**
   * Move the browser focus to the focused date, after the next render. Call it
   * after all other updates: without batching, each of them renders on its own.
   */
  requestFocus: (request?: FocusRequest) => void
  /** Leave the browser focus where it is */
  cancelFocus: () => void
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
    containerRef,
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
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const autoFocusRef = useRef(autoFocus)

  const requestFocus = useCallback((request: FocusRequest = {}) => {
    // A new object, so every request is handled
    setFocusRequest({ ...request })
  }, [])

  const cancelFocus = useCallback(() => {
    autoFocusRef.current = false
    setFocusRequest(null)
  }, [])

  const setFocusedDate = useCallback(
    (date: Day) => {
      syncFocusedDate(date)
      requestFocus()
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
      // Disabled days can't be focused. Their grid also handles the keyboard.
      const target = element?.disabled
        ? element.closest<HTMLElement>('[role="grid"]')
        : element
      if (target) focusInCalendar(target)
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
   * Handle a focus request once, in the render that has it. The month and the
   * focused date are both updated then. A request never waits for a later
   * change, which can come from the app.
   */
  const handledRequestRef = useRef(focusRequest)
  useIsomorphicLayoutEffect(() => {
    if (focusRequest === handledRequestRef.current) return
    handledRequestRef.current = focusRequest
    if (!focusRequest) return
    autoFocusRef.current = false

    const { unlessMonth } = focusRequest
    if (unlessMonth && isSameMonth(unlessMonth, initialDate)) return
    const container = containerRef?.current
    if (container && isFocusElsewhere(container)) return
    focusDate(focusedDate)
  }, [focusRequest, initialDate, containerRef, focusDate, focusedDate])

  /**
   * Focus the focused date when the calendar appears. Later than a request:
   * useFocusTrap first has to remember which element had the focus.
   */
  useEffect(() => {
    if (!autoFocusRef.current) return
    const timeoutId = setTimeout(() => {
      if (!autoFocusRef.current) return
      autoFocusRef.current = false
      focusDate(focusedDate)
    }, 0)
    return () => clearTimeout(timeoutId)
  }, [focusDate, focusedDate])

  return {
    focusedDate,
    setFocusedDate,
    syncFocusedDate,
    requestFocus,
    cancelFocus,
    resetFocus,
    getCellRef,
    focusDate
  }
}
