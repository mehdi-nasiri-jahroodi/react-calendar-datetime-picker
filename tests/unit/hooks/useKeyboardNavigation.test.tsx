import { renderHook } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useKeyboardNavigation } from '@/hooks/useKeyboardNavigation'
import type { Day } from '@/types'

describe('useKeyboardNavigation', () => {
  let containerRef: { current: HTMLDivElement | null }
  const focusedDate: Day = { year: 2023, month: 1, day: 15 } // Jan 15 2023
  const onFocusedDateChange = vi.fn()
  const onDateSelect = vi.fn()
  const onMonthNavigate = vi.fn()
  const onGoToToday = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = '<div id="container" tabindex="0"></div>'
    containerRef = {
      current: document.getElementById('container') as HTMLDivElement
    }
    onFocusedDateChange.mockClear()
    onDateSelect.mockClear()
    onMonthNavigate.mockClear()
    onGoToToday.mockClear()
  })

  afterEach(() => {
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  const getHookProps = (overrides = {}) => ({
    focusedDate,
    calendarSystem: 'gregorian' as const,
    type: 'single' as const,
    containerRef: containerRef as React.RefObject<HTMLDivElement>,
    enabled: true,
    onFocusedDateChange,
    onDateSelect,
    onMonthNavigate,
    onGoToToday,
    ...overrides
  })

  it('handles ArrowRight (next day)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 16 })
    )
  })

  it('handles ArrowLeft (prev day)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 14 })
    )
  })

  it('handles ArrowDown (next week)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 22 })
    )
  })

  it('handles ArrowUp (prev week)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowUp',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 8 })
    )
  })

  it('handles RTL navigation for fa locale', () => {
    renderHook(() =>
      useKeyboardNavigation(
        getHookProps({ calendarSystem: 'jalali', direction: 'rtl' })
      )
    )

    // In RTL, Left is Next, Right is Prev

    // Right arrow (Prev day)
    let event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)
    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 14 })
    )

    // Left arrow (Next day)
    event = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })
    containerRef.current?.dispatchEvent(event)
    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 16 })
    )
  })

  it('handles Enter/Space to select', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    let event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    containerRef.current?.dispatchEvent(event)
    expect(onDateSelect).toHaveBeenCalledWith(focusedDate)

    event = new KeyboardEvent('keydown', { key: ' ', bubbles: true })
    containerRef.current?.dispatchEvent(event)
    expect(onDateSelect).toHaveBeenCalledTimes(2)
  })

  it('handles Home (start of month)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', { key: 'Home', bubbles: true })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 1 })
    )
  })

  it('handles End (end of month)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', { key: 'End', bubbles: true })
    containerRef.current?.dispatchEvent(event)

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 31 })
    )
  })

  it.each([
    ['End', { year: 1403, month: 12, day: 5 }, { month: 12, day: 30 }], // Leap year
    ['End', { year: 1404, month: 12, day: 5 }, { month: 12, day: 29 }],
    ['End', { year: 1404, month: 6, day: 5 }, { month: 6, day: 31 }],
    ['End', { year: 1404, month: 7, day: 5 }, { month: 7, day: 30 }],
    [
      'ArrowRight',
      { year: 1403, month: 12, day: 30 },
      { year: 1404, month: 1, day: 1 }
    ],
    [
      'ArrowRight',
      { year: 1404, month: 12, day: 29 },
      { year: 1405, month: 1, day: 1 }
    ],
    [
      'ArrowLeft',
      { year: 1404, month: 1, day: 1 },
      { year: 1403, month: 12, day: 30 }
    ]
  ])('handles %s in the Jalali calendar from %o', (key, from, expected) => {
    renderHook(() =>
      useKeyboardNavigation(
        getHookProps({ calendarSystem: 'jalali', focusedDate: from })
      )
    )

    containerRef.current?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true })
    )

    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining(expected)
    )
  })

  it('handles PageUp (prev month)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', { key: 'PageUp', bubbles: true })
    containerRef.current?.dispatchEvent(event)

    expect(onMonthNavigate).toHaveBeenCalledWith('prev')

    vi.advanceTimersByTime(0)
    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2022, month: 12, day: 15 })
    )
  })

  it('handles PageDown (next month)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'PageDown',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onMonthNavigate).toHaveBeenCalledWith('next')

    vi.advanceTimersByTime(0)
    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 2, day: 15 })
    )
  })

  it.each([
    ['gregorian', 'PageDown', [2023, 11, 15], [2023, 12, 15]],
    ['gregorian', 'PageDown', [2023, 12, 15], [2024, 1, 15]],
    ['gregorian', 'PageUp', [2024, 1, 15], [2023, 12, 15]],
    ['gregorian', 'PageUp', [2023, 2, 15], [2023, 1, 15]],
    // The closest day, if the month is shorter
    ['gregorian', 'PageDown', [2023, 1, 31], [2023, 2, 28]],
    ['gregorian', 'PageDown', [2024, 1, 31], [2024, 2, 29]],
    ['jalali', 'PageDown', [1403, 11, 30], [1403, 12, 30]], // Leap year
    ['jalali', 'PageDown', [1404, 11, 30], [1404, 12, 29]],
    ['jalali', 'PageDown', [1404, 12, 29], [1405, 1, 29]],
    ['jalali', 'PageUp', [1404, 1, 31], [1403, 12, 30]]
  ])('%s: %s goes from %o to %o', (calendarSystem, key, from, to) => {
    const toDay = ([year, month, day]: number[]) => ({ year, month, day })
    renderHook(() =>
      useKeyboardNavigation(
        getHookProps({ calendarSystem, focusedDate: toDay(from) })
      )
    )
    containerRef.current?.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true })
    )
    expect(onFocusedDateChange).toHaveBeenLastCalledWith(toDay(to))
  })

  it.each([
    ['PageUp', true],
    ['PageDown', true],
    ['Home', true],
    ['End', true],
    ['ArrowUp', true],
    ['ArrowDown', true],
    [' ', true],
    // Keys the calendar doesn't use still work in the browser
    ['Tab', false],
    ['a', false]
  ])('key "%s" is kept from scrolling the page: %s', (key, isPrevented) => {
    renderHook(() => useKeyboardNavigation(getHookProps()))
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true
    })
    containerRef.current?.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(isPrevented)
  })

  it('handles T key (go to today)', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', { key: 't', bubbles: true })
    containerRef.current?.dispatchEvent(event)

    expect(onGoToToday).toHaveBeenCalled()
  })

  it('respects isDateSelectable', () => {
    // Disable next day (Jan 16)
    const isDateSelectable = (date: Day) => date.day !== 16

    renderHook(() => useKeyboardNavigation(getHookProps({ isDateSelectable })))

    // Try to go right (to 16) -> should skip to 17
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    // The implementation recursively finds next available date
    expect(onFocusedDateChange).toHaveBeenCalledWith(
      expect.objectContaining({ year: 2023, month: 1, day: 17 })
    )
  })

  it('handles Ctrl+ArrowRight for month navigation', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      ctrlKey: true,
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    // Should navigate to next month
    expect(onMonthNavigate).toHaveBeenCalledWith('next')
  })

  it('handles Ctrl+ArrowLeft for month navigation', () => {
    renderHook(() => useKeyboardNavigation(getHookProps()))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      ctrlKey: true,
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    // Should navigate to previous month
    expect(onMonthNavigate).toHaveBeenCalledWith('prev')
  })

  it('ignores keyboard events when disabled', () => {
    renderHook(() => useKeyboardNavigation(getHookProps({ enabled: false })))

    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    // Should not call any callbacks
    expect(onFocusedDateChange).not.toHaveBeenCalled()
    expect(onDateSelect).not.toHaveBeenCalled()
  })

  it('handles month boundary crossing with arrow keys', () => {
    const endOfMonth: Day = { year: 2023, month: 1, day: 31 }

    renderHook(() =>
      useKeyboardNavigation(getHookProps({ focusedDate: endOfMonth }))
    )

    // ArrowRight from last day of month should navigate to next month
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onMonthNavigate).toHaveBeenCalledWith('next')
  })

  it('handles year boundary crossing with arrow keys', () => {
    const endOfYear: Day = { year: 2023, month: 12, day: 31 }

    renderHook(() =>
      useKeyboardNavigation(getHookProps({ focusedDate: endOfYear }))
    )

    // ArrowRight from last day of year should navigate to next year
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true
    })
    containerRef.current?.dispatchEvent(event)

    expect(onMonthNavigate).toHaveBeenCalledWith('next')
  })
})
