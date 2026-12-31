import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, renderHook, act, fireEvent } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { useCalendarState } from '@/hooks/useCalendarState'
import type { Day, Range } from '@/types'

const day = (d: number, hour?: number, minute?: number): Day =>
  hour === undefined
    ? { year: 2026, month: 12, day: d }
    : { year: 2026, month: 12, day: d, hour, minute }

const setup = (
  type: 'single' | 'range' | 'week',
  initValue: Day | Range | null,
  withTime = true
) =>
  renderHook(() =>
    useCalendarState({
      calendarSystem: 'gregorian',
      type,
      initValue,
      withTime,
      onChange: vi.fn()
    })
  ).result

type Result = ReturnType<typeof setup>

const select = (result: Result, ...days: Day[]) =>
  days.forEach((d) => act(() => result.current.actions.selectDate(d)))

describe('useCalendarState keeps the selected time', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 1, 12, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('single', () => {
    it('keeps the time when another day is selected', () => {
      const result = setup('single', day(24, 14, 30))
      select(result, day(15))
      expect(result.current.state.selectedValue).toEqual(day(15, 14, 30))
    })

    it('keeps midnight', () => {
      const result = setup('single', day(24, 0, 0))
      select(result, day(15))
      expect(result.current.state.selectedValue).toEqual(day(15, 0, 0))
    })

    it('keeps a time changed in the time selector', () => {
      const result = setup('single', day(24, 14, 30))
      act(() => result.current.actions.updateTime(day(24), 8, 5))
      select(result, day(15))
      expect(result.current.state.selectedValue).toEqual(day(15, 8, 5))
    })

    it('starts at 00:00 after the selection is cleared', () => {
      const result = setup('single', day(24, 14, 30))
      act(() => result.current.actions.clearSelection())
      select(result, day(15))
      expect(result.current.state.selectedValue).toEqual(day(15, 0, 0))
    })

    it('does not add a time when withTime is false', () => {
      const result = setup('single', day(24, 14, 30), false)
      select(result, day(15))
      expect(result.current.state.selectedValue).toEqual(day(15))
    })
  })

  describe('range', () => {
    const range: Range = { from: day(20, 9, 15), to: day(24, 14, 30) }

    it('keeps the start and end times when a new range is selected', () => {
      const result = setup('range', range)
      select(result, day(10))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 9, 15),
        to: null
      })
      select(result, day(12))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 9, 15),
        to: day(12, 14, 30)
      })
    })

    it('keeps times on their own side when the days are picked in reverse', () => {
      const result = setup('range', range)
      select(result, day(12), day(10))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 9, 15),
        to: day(12, 14, 30)
      })
    })

    it('does not end before it starts when both picks are the same day', () => {
      const result = setup('range', {
        from: day(20, 18, 0),
        to: day(24, 9, 0)
      })
      select(result, day(10), day(10))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 18, 0),
        to: day(10, 18, 0)
      })
    })

    it('selects full days after the selection is cleared', () => {
      const result = setup('range', range)
      select(result, day(10))
      act(() => result.current.actions.clearSelection())
      select(result, day(10), day(12))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 0, 0),
        to: day(12, 23, 59)
      })
    })

    it.each([
      ['in order', [10, 12]],
      ['in reverse', [12, 10]]
    ])('selects full days without a selected time, %s', (_name, days) => {
      const result = setup('range', null)
      select(result, ...days.map((d) => day(d)))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 0, 0),
        to: day(12, 23, 59)
      })
    })

    it('includes the whole day when both picks are the same', () => {
      const result = setup('range', null)
      select(result, day(10), day(10))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 0, 0),
        to: day(10, 23, 59)
      })
    })

    it('keeps a changed start time when the days are picked in reverse', () => {
      const result = setup('range', null)
      select(result, day(12))
      act(() => result.current.actions.updateTime(day(12), 9, 0, 'from'))
      select(result, day(10))
      expect(result.current.state.selectedValue).toEqual({
        from: day(10, 9, 0),
        to: day(12, 23, 59)
      })
    })
  })

  it('keeps the start and end times when another week is selected', () => {
    const result = setup('week', { from: day(20, 9, 15), to: day(26, 14, 30) })
    select(result, day(9))
    expect(result.current.state.selectedValue).toEqual({
      from: day(6, 9, 15),
      to: day(12, 14, 30)
    })
  })

  it('keeps the time when a day is selected with the keyboard', () => {
    const onChange = vi.fn()
    const { container } = render(
      <DtCalendar initValue={day(24, 14, 30)} withTime onChange={onChange} />
    )
    const grid = container.querySelector('[role="grid"]')!
    fireEvent.keyDown(grid, { key: 'ArrowRight' })
    fireEvent.keyDown(grid, { key: 'Enter' })
    expect(onChange.mock.lastCall?.[0]).toEqual(day(25, 14, 30))
  })
})
