import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * Check if the component is rendered on the server or hydrated from its HTML.
 * Use it to leave out values that can be different on the server. The component
 * renders again right after hydration. Always false without server rendering.
 */
export function useIsHydrating(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => false,
    () => true
  )
}
