import { useEffect, useLayoutEffect } from 'react'

/** A layout effect, without the warning of React 18 on the server */
export const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect
