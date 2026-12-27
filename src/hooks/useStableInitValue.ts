import { useCallback, useState } from 'react'
import type { InitValueInput } from '../types'
import { areValuesEqual } from '../utils/normalize'

// The time between creating a value and rendering the calendar with it
const RENDER_DELAY_MS = 1000

const getNow = () => Date.now()

const getTimestamp = (value: unknown): number => {
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value
  return typeof value === 'string' ? Date.parse(value) : NaN
}

/**
 * Check if a value only changed because time passed, like `new Date()` in the
 * render function. Other parts of a range or list can stay the same.
 */
function isMovedByClock(
  previous: unknown,
  next: unknown,
  elapsed: number
): boolean {
  const areMoved = (a: unknown[], b: unknown[]) =>
    a.length === b.length &&
    a.every(
      (item, i) =>
        areValuesEqual(item, b[i]) || isMovedByClock(item, b[i], elapsed)
    )

  if (Array.isArray(previous) && Array.isArray(next)) {
    return areMoved(previous, next)
  }
  if (
    previous &&
    next &&
    typeof previous === 'object' &&
    typeof next === 'object' &&
    'from' in previous &&
    'from' in next &&
    'to' in previous &&
    'to' in next
  ) {
    return areMoved([previous.from, previous.to], [next.from, next.to])
  }

  const change = getTimestamp(next) - getTimestamp(previous)
  return Math.abs(change - elapsed) < RENDER_DELAY_MS
}

/**
 * Keep the same initValue until its content changes.
 *
 * `initValue={new Date()}` creates a slightly later date on every render. Only
 * the day matters, and the minute with withTime, so later dates are not a
 * change until one of those is different. After the user selected something,
 * the passing time is never a change, because it would replace the selection.
 *
 * @returns The value, and a function to call when the user changes the selection
 */
export function useStableInitValue(
  initValue: InitValueInput | undefined,
  withTime: boolean
): [InitValueInput | undefined, () => void] {
  const [stable, setStable] = useState(() => ({
    value: initValue,
    receivedAt: getNow()
  }))
  const [hasUserSelected, setHasUserSelected] = useState(false)
  const markUserSelection = useCallback(() => setHasUserSelected(true), [])

  if (
    areValuesEqual(stable.value, initValue, !withTime) ||
    (hasUserSelected &&
      isMovedByClock(stable.value, initValue, getNow() - stable.receivedAt))
  ) {
    return [stable.value, markUserSelection]
  }
  setStable({ value: initValue, receivedAt: getNow() })
  setHasUserSelected(false)
  return [initValue, markUserSelection]
}
