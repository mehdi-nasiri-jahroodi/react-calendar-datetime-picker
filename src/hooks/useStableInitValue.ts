import { useState } from 'react'
import type { InitValueInput } from '../types'
import { areValuesEqual } from '../utils/normalize'

/**
 * Keep the same initValue until its content changes.
 *
 * `initValue={new Date()}` creates a slightly later date on every render. Only
 * the day matters, and the minute with withTime, so later dates are not a
 * change until one of those is different.
 */
export function useStableInitValue(
  initValue: InitValueInput | undefined,
  withTime: boolean
): InitValueInput | undefined {
  const [stableValue, setStableValue] = useState(initValue)

  if (areValuesEqual(stableValue, initValue, !withTime)) {
    return stableValue
  }
  setStableValue(initValue)
  return initValue
}
