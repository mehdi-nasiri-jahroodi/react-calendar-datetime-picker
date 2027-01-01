/**
 * Focus Trap Hook
 * Traps focus within a container element (useful for modals)
 */

import { useEffect, RefObject } from 'react'
import { focusInCalendar, getActiveElement } from '../utils/focus'

export interface UseFocusTrapOptions {
  /** Container ref to trap focus within */
  containerRef: RefObject<HTMLElement>
  /** Whether focus trap is enabled */
  enabled?: boolean
  /** Whether to auto-focus first element on mount */
  autoFocus?: boolean
  /** Whether to restore focus to trigger element on unmount */
  restoreFocus?: boolean
}

/**
 * Get all elements within a container that can be reached with Tab
 */
const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(', ')

  // Days other than the focused one have tabindex -1
  return [...container.querySelectorAll<HTMLElement>(selector)].filter(
    (element) => element.tabIndex >= 0
  )
}

/**
 * Custom hook for trapping focus within a container
 */
export const useFocusTrap = (options: UseFocusTrapOptions) => {
  const {
    containerRef,
    enabled = true,
    autoFocus = true,
    restoreFocus = true
  } = options

  useEffect(() => {
    if (!enabled || !containerRef.current) return

    const container = containerRef.current
    const previouslyFocusedElement = getActiveElement() as HTMLElement | null

    // Auto-focus first focusable element
    let focusTimeoutId: ReturnType<typeof setTimeout> | undefined
    if (autoFocus) {
      const focusableElements = getFocusableElements(container)
      if (focusableElements.length > 0) {
        // Small delay to ensure DOM is ready
        focusTimeoutId = setTimeout(() => {
          // The content can already have focused something better
          if (container.contains(getActiveElement())) return
          focusableElements[0].focus({ preventScroll: true })
        }, 10)
      }
    }

    /**
     * Handle Tab key to trap focus
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements(container)
      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]

      // The active element can be a clicked day that Tab doesn't reach, so
      // compare positions instead of elements
      const active = getActiveElement()
      // The focus falls back to the body when the focused element disappears
      const isLost = !active || active === document.body
      if (!isLost && !container.contains(active)) return
      const isAtStart =
        isLost ||
        !(
          active.compareDocumentPosition(firstElement) &
          Node.DOCUMENT_POSITION_PRECEDING
        )
      const isAtEnd =
        isLost ||
        !(
          active.compareDocumentPosition(lastElement) &
          Node.DOCUMENT_POSITION_FOLLOWING
        )

      // Shift + Tab
      if (event.shiftKey) {
        if (isAtStart) {
          event.preventDefault()
          focusInCalendar(lastElement)
        }
      }
      // Tab
      else {
        if (isAtEnd) {
          event.preventDefault()
          focusInCalendar(firstElement)
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    // Cleanup
    return () => {
      clearTimeout(focusTimeoutId)
      document.removeEventListener('keydown', handleKeyDown)

      // Restore focus to previously focused element
      if (restoreFocus && previouslyFocusedElement) {
        // Scrolling here would move the page under the pointer, and the click
        // that closed the modal would miss its target
        previouslyFocusedElement.focus({ preventScroll: true })
      }
    }
  }, [containerRef, enabled, autoFocus, restoreFocus])
}
