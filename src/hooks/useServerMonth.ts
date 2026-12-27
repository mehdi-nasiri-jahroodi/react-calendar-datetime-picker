import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * Get the month in the server HTML while the page is hydrated, such as
 * "2026-12". The page can be opened in a later month than it was built in, but
 * the first render has to match the HTML. Null in every other render.
 *
 * @param id - ID of the element with the month in data-month
 */
export function useServerMonth(id: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => null,
    () =>
      typeof document === 'undefined'
        ? null
        : (document.getElementById(id)?.dataset.month ?? null)
  )
}
