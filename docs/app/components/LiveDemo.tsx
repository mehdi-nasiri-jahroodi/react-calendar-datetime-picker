'use client'

import React, { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

interface LiveDemoProps {
  children: React.ReactNode
  /** Space to keep free until the demo is shown */
  minHeight?: number
}

/**
 * Shows a live calendar or its result only in the browser. The pages are built
 * once, so the HTML would keep the day and timezone of the build.
 */
export function LiveDemo({ children, minHeight = 0 }: LiveDemoProps) {
  const isBrowser = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )

  return isBrowser ? <>{children}</> : <div style={{ minHeight }} />
}
