/**
 * Get the focused element. For an element in shadow DOM, the document only
 * tells which host it is in.
 */
export function getActiveElement(): Element | null {
  let active = document.activeElement
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement
  }
  return active
}

/**
 * Check if the focus is on something else on the page, such as another field.
 * Not when it is lost: removing the focused element moves it to the body, and
 * some dialogs move it to themselves then.
 */
export function isFocusElsewhere(container: Element): boolean {
  const root = container.getRootNode() as Document | ShadowRoot
  const active = root.activeElement
  if (active) return !active.contains(container) && !container.contains(active)
  // In shadow DOM, the focus can be outside of it
  return 'host' in root && isFocusElsewhere(root.host)
}

/**
 * Focus an element without moving the page. A calendar that is higher than the
 * screen scrolls on its own, so only the calendar scrolls to the element.
 */
export function focusInCalendar(element: HTMLElement): void {
  element.focus({ preventScroll: true })

  const months = element.closest('.calendar-months-wrapper')
  if (months) scrollToElement(months, element)

  const calendar = element.closest('.calendar-core')
  const header = calendar?.querySelector('.calendar-header')
  // The header stays at the top, over the days
  if (calendar && !header?.contains(element)) {
    scrollToElement(calendar, element, header?.clientHeight)
  }
}

function scrollToElement(
  container: Element,
  element: HTMLElement,
  covered = 0
): void {
  if (container.scrollHeight <= container.clientHeight) return
  const { top, bottom } = element.getBoundingClientRect()
  const visible = container.getBoundingClientRect()
  const visibleTop = visible.top + covered
  if (top < visibleTop) {
    container.scrollTop -= visibleTop - top
  } else if (bottom > visible.bottom) {
    container.scrollTop += bottom - visible.bottom
  }
}
