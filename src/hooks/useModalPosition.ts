import { useState, useEffect, useRef, useMemo, type RefObject } from 'react'

export interface ModalPosition {
  top: number
  left: number
  position: 'below' | 'above'
}

/**
 * Get where `position: fixed` starts for children of an element. That is the
 * corner of the viewport, unless an ancestor has a transform or filter, such as
 * a centered dialog. Then it is the corner of that ancestor.
 */
function getFixedOrigin(parent: HTMLElement | null): {
  top: number
  left: number
} {
  if (!parent) return { top: 0, left: 0 }
  // Measured with an own element, because the modal is moved by its animation
  const probe = document.createElement('div')
  probe.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden'
  parent.appendChild(probe)
  const { top, left } = probe.getBoundingClientRect()
  probe.remove()
  return { top, left }
}

/**
 * Check if an element is in a scrolled container, also through shadow roots
 */
function isInside(element: Element, container: Element): boolean {
  if (container.contains(element)) return true
  const root = element.getRootNode()
  return root instanceof ShadowRoot && isInside(root.host, container)
}

/**
 * Check if scrolling moved the trigger out of the window or out of the
 * container that scrolled, such as a panel with `overflow: auto`
 */
function isScrolledAway(trigger: Element, scrolled: EventTarget | null) {
  const rect = trigger.getBoundingClientRect()
  if (
    rect.bottom < 0 ||
    rect.top > window.innerHeight ||
    rect.right < 0 ||
    rect.left > window.innerWidth
  ) {
    return true
  }
  // The lists in the calendar scroll too, but the trigger is not in them
  if (!(scrolled instanceof Element) || !isInside(trigger, scrolled)) {
    return false
  }
  const box = scrolled.getBoundingClientRect()
  return (
    rect.bottom < box.top ||
    rect.top > box.bottom ||
    rect.right < box.left ||
    rect.left > box.right
  )
}

/**
 * Hook to calculate and manage modal position relative to a trigger element
 */
export function useModalPosition(
  triggerRef: RefObject<HTMLElement | null>,
  modalRef: RefObject<HTMLDivElement | null>,
  isOpen: boolean,
  direction: 'ltr' | 'rtl',
  onTriggerHidden?: () => void
) {
  const [modalPosition, setModalPosition] = useState<ModalPosition | null>(null)
  const isRTL = direction === 'rtl'
  // Side of the open modal, so it only changes sides when it has to
  const sideRef = useRef<ModalPosition['position']>('below')

  // Calculate modal position relative to trigger element
  const calculateModalPosition = useMemo(() => {
    return () => {
      if (!triggerRef.current || !modalRef.current) return

      const triggerRect = triggerRef.current.getBoundingClientRect()
      const modalRect = modalRef.current.getBoundingClientRect()
      const modalHeight = modalRect.height || 400 // Use actual height or fallback
      const modalWidth = modalRect.width || 400 // Use actual width or fallback
      const spacing = 4 // Space between trigger and modal
      const viewportHeight = window.innerHeight
      const viewportWidth = window.innerWidth

      let top = triggerRect.bottom + spacing
      let position: 'below' | 'above' = 'below'

      const topAbove = triggerRect.top - modalHeight - spacing
      const fitsBelow = top + modalHeight <= viewportHeight
      const staysAbove = sideRef.current === 'above' && topAbove >= 0
      if (!fitsBelow || staysAbove) {
        top = topAbove
        position = 'above'
      }
      sideRef.current = position

      // Ensure modal doesn't go above viewport
      if (top < 0) {
        top = spacing
      }

      // Align with the start of the trigger: its right edge in RTL
      let left = isRTL ? triggerRect.right - modalWidth : triggerRect.left

      // Move the modal only as far as needed to keep it on the screen
      if (left + modalWidth > viewportWidth) {
        left = viewportWidth - modalWidth - spacing
      }
      if (left < 0) {
        left = spacing
      }

      const origin = getFixedOrigin(modalRef.current.parentElement)
      setModalPosition({
        top: top - origin.top,
        left: left - origin.left,
        position
      })
    }
  }, [isRTL, triggerRef, modalRef])

  // Calculate position when modal opens
  useEffect(() => {
    if (!isOpen || !modalRef.current || !triggerRef.current) return
    sideRef.current = 'below'

    // Small delay to ensure DOM is ready
    const timeoutId = window.setTimeout(() => {
      calculateModalPosition()
    }, 10)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [isOpen, calculateModalPosition, modalRef, triggerRef])

  // Store calculateModalPosition in ref for use in effects
  const calculateModalPositionRef = useRef(calculateModalPosition)
  useEffect(() => {
    calculateModalPositionRef.current = calculateModalPosition
  }, [calculateModalPosition])

  // Recalculate position when the modal changes size: months have 4 to 6 weeks,
  // and the month and year views have their own height
  useEffect(() => {
    if (!isOpen || !modalRef.current) return
    if (typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => {
      calculateModalPositionRef.current()
    })
    observer.observe(modalRef.current)
    return () => observer.disconnect()
  }, [isOpen, modalRef])

  // Recalculate position on window resize or scroll
  useEffect(() => {
    if (isOpen) {
      const handleResize = () => {
        calculateModalPositionRef.current()
      }
      const handleScroll = (event: Event) => {
        if (
          triggerRef.current &&
          isScrolledAway(triggerRef.current, event.target)
        ) {
          onTriggerHidden?.()
          return
        }
        calculateModalPositionRef.current()
      }

      window.addEventListener('resize', handleResize)
      window.addEventListener('scroll', handleScroll, true)
      // Scrolling in shadow DOM doesn't reach the window
      const root = triggerRef.current?.getRootNode()
      root?.addEventListener('scroll', handleScroll, true)
      return () => {
        window.removeEventListener('resize', handleResize)
        window.removeEventListener('scroll', handleScroll, true)
        root?.removeEventListener('scroll', handleScroll, true)
      }
    }
  }, [isOpen, triggerRef, onTriggerHidden])

  // Expose null position when modal is closed to simplify consumers & tests
  return {
    modalPosition: isOpen ? modalPosition : null,
    calculateModalPosition
  }
}
