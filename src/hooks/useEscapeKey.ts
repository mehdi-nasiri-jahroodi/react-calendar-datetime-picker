import { useEffect } from 'react'

/**
 * Hook to handle Escape key press
 * While the picker is open, Escape only closes the picker. A dialog around it
 * listens on the document, some of them in the capture phase, so the picker has
 * to be first: on the window. Native dialogs are kept open by preventDefault.
 */
export function useEscapeKey(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      onClose()
    }

    window.addEventListener('keydown', handleEscape, true)
    return () => {
      window.removeEventListener('keydown', handleEscape, true)
    }
  }, [isOpen, onClose])
}
