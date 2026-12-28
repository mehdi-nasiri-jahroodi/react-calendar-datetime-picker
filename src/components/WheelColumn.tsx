/**
 * Wheel Column Component
 * One wheel of the wheel time picker. Turns input into a chosen option, and
 * leaves the movement to WheelMotion.
 */

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  WheelMotion,
  WHEEL_FACES,
  WHEEL_ITEM_HEIGHT
} from '../utils/wheel-motion'

export interface WheelOption {
  value: number
  label: string
}

export interface WheelColumnProps {
  options: WheelOption[]
  value: number
  /** Accessible name */
  label: string
  /** Repeat the options, so the wheel has no start or end */
  loop?: boolean
  disabled?: boolean
  className?: string
  onChange: (value: number) => void
}

const DRAG_THRESHOLD = 4
// How long an item has to stay in the center to be selected while scrolling
const SCROLL_SELECT_DELAY = 90
// How long after the last scroll event the wheel turns to the nearest item
const SCROLL_END_DELAY = 150
// Movements before the release that count for the speed of a flick
const FLICK_TIME = 80
// Seconds a flick goes on for, and the most items it can pass
const FLICK_DURATION = 0.2
const MAX_FLICK = 20

interface Drag {
  pointerId: number
  startY: number
  startPosition: number
  /** The wheel was turning from a flick, so the press only stops it */
  stopsFlick: boolean
  moved: boolean
  samples: { time: number; position: number }[]
}

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

export const WheelColumn: React.FC<WheelColumnProps> = (props) => {
  const {
    options,
    value,
    label,
    loop = false,
    disabled = false,
    className = '',
    onChange
  } = props

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  )

  const wheelRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<Drag | null>(null)
  // Position while scrolling, and whether the item there is selected
  const scrollRef = useRef<{
    position: number
    selected: boolean
    selectTimer: ReturnType<typeof setTimeout>
    endTimer: ReturnType<typeof setTimeout>
  } | null>(null)
  // The wheel turns because of a flick, and not a click or a key
  const isFlickRef = useRef(false)
  const [motion] = useState(() => new WheelMotion())
  const [, renderAgain] = React.useReducer((n: number) => n + 1, 0)

  const stopScrolling = () => {
    clearTimeout(scrollRef.current?.selectTimer)
    clearTimeout(scrollRef.current?.endTimer)
    scrollRef.current = null
  }

  /** Turn to an item and select it */
  const select = (index: number, speed?: number) => {
    stopScrolling()
    isFlickRef.current = false
    const item = motion.limit(index)
    motion.turnTo(item, speed)
    const next = options[motion.toOption(item)].value
    if (next !== value) onChange(next)
    // The change can be rejected, and then the wheel has to turn back
    renderAgain()
  }

  // Turn to the value. Runs after every render, because a rejected change
  // leaves the wheel on another item without changing the value.
  useIsomorphicLayoutEffect(() => {
    if (!wheelRef.current) return
    const isNew = motion.setup(
      [...wheelRef.current.children] as HTMLElement[],
      options.map((option) => option.label),
      loop
    )
    if (isNew) {
      stopScrolling()
      motion.jumpTo(selectedIndex)
      return
    }
    if (disabled && (dragRef.current || scrollRef.current)) {
      // The wheel can be between two items, so always turn it back
      dragRef.current = null
      stopScrolling()
      motion.turnTo(motion.closest(selectedIndex))
      return
    }
    // The user is moving the wheel
    if (dragRef.current) return
    const scroll = scrollRef.current
    if (scroll) {
      const item = motion.toOption(Math.round(scroll.position))
      const isRejected = scroll.selected && item !== selectedIndex
      if (!isRejected) return
      stopScrolling()
    }
    const index = motion.closest(selectedIndex)
    if (index !== motion.targetIndex) {
      isFlickRef.current = false
      motion.turnTo(index)
    }
  })

  const handleWheel = (e: WheelEvent) => {
    // Pinch to zoom, or scrolling sideways
    if (disabled || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    // React listens passively, and the page would scroll too
    e.preventDefault()
    if (dragRef.current || e.deltaY === 0) return
    isFlickRef.current = false

    // One notch of a mouse wheel is one item, and a trackpad moves by pixels
    const pixels = e.deltaMode === 0 ? e.deltaY : e.deltaY * WHEEL_ITEM_HEIGHT
    const items = Math.min(1, Math.max(-1, pixels / WHEEL_ITEM_HEIGHT))
    const previous = scrollRef.current
    const from = previous?.position ?? motion.targetIndex
    const position = motion.limit(from + items)

    // A trackpad sends tiny movements long after the wheel seems to stop, so
    // select an item once it stays in the center, and not after the last one
    const isSameItem = previous && Math.round(from) === Math.round(position)
    if (!isSameItem) clearTimeout(previous?.selectTimer)
    clearTimeout(previous?.endTimer)
    scrollRef.current = {
      position,
      selected: isSameItem ? previous.selected : false,
      selectTimer: isSameItem
        ? previous.selectTimer
        : setTimeout(() => timersRef.current.select(), SCROLL_SELECT_DELAY),
      endTimer: setTimeout(() => timersRef.current.end(), SCROLL_END_DELAY)
    }

    // Stay longer near the center of an item, like a wheel with notches
    const item = Math.round(position)
    motion.turnTo(item + 4 * (position - item) ** 3)
  }

  const selectScrolled = () => {
    const scroll = scrollRef.current
    if (!scroll) return
    scroll.selected = true
    const next = options[motion.toOption(Math.round(scroll.position))].value
    if (next === value) return
    onChange(next)
    renderAgain()
  }

  const endScroll = () => {
    const scroll = scrollRef.current
    if (!scroll) return
    if (!scroll.selected) selectScrolled()
    stopScrolling()
    motion.turnTo(Math.round(scroll.position))
    renderAgain()
  }

  // The listener and the timer outlive renders, so they need the latest props
  const handleWheelRef = useRef(handleWheel)
  const timersRef = useRef({ select: selectScrolled, end: endScroll })
  useIsomorphicLayoutEffect(() => {
    handleWheelRef.current = handleWheel
    timersRef.current = { select: selectScrolled, end: endScroll }
  })

  useEffect(() => {
    const wheel = wheelRef.current
    const listener = (e: WheelEvent) => handleWheelRef.current(e)
    wheel?.addEventListener('wheel', listener, { passive: false })
    return () => {
      wheel?.removeEventListener('wheel', listener)
      // Closing the picker right after scrolling must not lose the change
      if (scrollRef.current?.selected === false) timersRef.current.select()
      clearTimeout(scrollRef.current?.selectTimer)
      clearTimeout(scrollRef.current?.endTimer)
      scrollRef.current = null
      motion.stop()
    }
  }, [motion])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    // The value is behind while the wheel is scrolling
    const current = motion.toOption(motion.targetIndex)
    const offsets: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      PageUp: 5,
      PageDown: -5,
      Home: -current,
      End: options.length - 1 - current
    }
    if (!(e.key in offsets)) return
    e.preventDefault()
    select(motion.targetIndex + offsets[e.key])
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || dragRef.current || e.button !== 0) return
    stopScrolling()
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startPosition: motion.position,
      stopsFlick: motion.isMoving && isFlickRef.current,
      moved: false,
      samples: []
    }
    motion.stop()
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag?.pointerId !== e.pointerId) return
    const distance = e.clientY - drag.startY
    if (!drag.moved && Math.abs(distance) < DRAG_THRESHOLD) return
    drag.moved = true

    const free = drag.startPosition - distance / WHEEL_ITEM_HEIGHT
    // Resist at the first and last item
    const limited = motion.limit(free)
    const position = limited + (free - limited) * 0.3
    motion.jumpTo(position)
    drag.samples = [
      ...drag.samples.filter(({ time }) => e.timeStamp - time < FLICK_TIME),
      { time: e.timeStamp, position }
    ]
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (drag?.pointerId !== e.pointerId) return
    dragRef.current = null

    if (drag.moved) {
      const first = drag.samples.find(
        ({ time }) => e.timeStamp - time < FLICK_TIME
      )
      const seconds = first ? (e.timeStamp - first.time) / 1000 : 0
      const speed =
        first && seconds > 0.01
          ? (motion.position - first.position) / seconds
          : 0
      const flick = Math.min(
        MAX_FLICK,
        Math.max(-MAX_FLICK, speed * FLICK_DURATION)
      )
      select(Math.round(motion.position + flick), flick / FLICK_DURATION)
      isFlickRef.current = Math.abs(flick) >= 1
    } else if (drag.stopsFlick || e.type === 'pointercancel') {
      select(Math.round(motion.position))
    } else {
      const rect = e.currentTarget.getBoundingClientRect()
      const y = e.clientY - (rect.top + rect.height / 2)
      select(motion.targetIndex + motion.itemsTo(y))
    }
  }

  return (
    <div
      ref={wheelRef}
      className={`time-wheel-column ${className}`}
      role='spinbutton'
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-disabled={disabled || undefined}
      aria-valuemin={options[0].value}
      aria-valuemax={options[options.length - 1].value}
      aria-valuenow={value}
      aria-valuetext={options[selectedIndex].label}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* WheelMotion fills and places these */}
      {Array.from({ length: WHEEL_FACES }, (_, i) => (
        <div
          key={i}
          className='time-wheel-face'
          style={{ height: WHEEL_ITEM_HEIGHT }}
          aria-hidden='true'
        />
      ))}
    </div>
  )
}

WheelColumn.displayName = 'WheelColumn'
