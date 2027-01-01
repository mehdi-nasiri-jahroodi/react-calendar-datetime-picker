import { useEffect, type RefObject } from 'react'

/** Elements in a <label> that handle their own clicks */
export const INTERACTIVE_ELEMENTS =
  'a, button, input, label, select, summary, textarea, [contenteditable]'

/**
 * Get the control that the browser clicks after a click on its <label>
 */
function getLabeledControl(target: Element): HTMLElement | null {
  const label = target.closest?.('label')
  return label && target.closest(INTERACTIVE_ELEMENTS) === label
    ? label.control
    : null
}

/**
 * Hook to detect clicks outside of specified elements
 */
export function useClickOutside(
  isOpen: boolean,
  pickerRef: RefObject<HTMLDivElement | null>,
  modalRef: RefObject<HTMLDivElement | null>,
  onClose: () => void
) {
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      // In shadow DOM, event.target is only the host
      const target = event.composedPath()[0] as Node | undefined
      if (!target) return

      // The input, custom trigger and buttons of this picker handle their own
      // clicks, also when the click is on their label. Closing here would make
      // them open the modal again.
      const control = getLabeledControl(target as Element) ?? target
      const ownControl = (control as Element).closest?.(
        '[aria-haspopup="dialog"], .calendar-picker-input, .calendar-picker-toggle, .calendar-picker-clear'
      )
      if (ownControl && pickerRef.current?.contains(ownControl)) {
        return
      }

      // Check if click is inside the calendar-core (the actual calendar component)
      const calendarCore = modalRef.current?.querySelector('.calendar-core')
      const isInsideCalendar = calendarCore?.contains(target) ?? false

      // Close if click is outside the calendar
      if (!isInsideCalendar) {
        onClose()
      }
    }

    // Use a delay to ensure input click handlers fire first
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside, true)
    }, 150)

    return () => {
      clearTimeout(timeoutId)
      document.removeEventListener('mousedown', handleClickOutside, true)
    }
  }, [isOpen, pickerRef, modalRef, onClose])
}
