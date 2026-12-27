import { useEffect, type RefObject } from 'react'

/**
 * Focus the current month or year when its view opens. Opening the view removes
 * the button that was clicked, so the focus would be lost otherwise.
 */
export function useFocusCurrentItem(
  containerRef: RefObject<HTMLElement | null>
): void {
  useEffect(() => {
    const container = containerRef.current
    const item =
      container?.querySelector<HTMLElement>('[aria-current]') ??
      // The displayed year can be outside the list
      container?.querySelector<HTMLElement>('button')
    item?.focus({ preventScroll: true })
  }, [containerRef])
}
