import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import {
  generateCalendarGrid,
  getWeekBounds,
  getMonthsToDisplay,
  getYearRange,
  getMonths,
  getWeekNumber
} from '@/utils/calendar-grid'
import type { Day } from '@/types'

describe('calendar-grid utils', () => {
  describe('generateCalendarGrid', () => {
    it('generates correct grid for Jan 2023 (English)', () => {
      // Jan 1 2023 is Sunday
      const month: Day = { year: 2023, month: 1, day: 1 }
      const grid = generateCalendarGrid(month, 'gregorian')

      expect(grid.length).toBe(6) // Always returns 6 weeks
      expect(grid[0].length).toBe(7)

      expect(grid[0][0]).toMatchObject({
        year: 2023,
        month: 1,
        day: 1,
        isCurrentMonth: true
      })

      // Check total days in current month
      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(31)
    })

    it('generates correct grid for Farvardin 1402 (Persian)', () => {
      // 1 Farvardin 1402 is Tuesday, 21 March 2023, and the week starts on
      // Saturday
      const month: Day = { year: 1402, month: 1, day: 1 }
      const grid = generateCalendarGrid(month, 'jalali')

      expect(grid.length).toBe(6)
      expect(grid[0].map(({ month, day }) => [month, day])).toEqual([
        [12, 27],
        [12, 28],
        [12, 29],
        [1, 1],
        [1, 2],
        [1, 3],
        [1, 4]
      ])
      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(31) // Farvardin has 31 days
    })

    it('handles February 2023 (28 days)', () => {
      const month: Day = { year: 2023, month: 2, day: 1 }
      const grid = generateCalendarGrid(month, 'gregorian')

      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(28)
    })

    it('handles leap year February 2024 (29 days)', () => {
      const month: Day = { year: 2024, month: 2, day: 1 }
      const grid = generateCalendarGrid(month, 'gregorian')

      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(29)
    })

    it('handles Persian leap year (Esfand 1403 has 30 days)', () => {
      const month: Day = { year: 1403, month: 12, day: 1 }
      const grid = generateCalendarGrid(month, 'jalali')

      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(30)
    })
  })

  describe('getMonthsToDisplay', () => {
    it('returns 1 month if numberOfMonths is 1', () => {
      const baseMonth = { year: 2023, month: 1, day: 1 }
      const result = getMonthsToDisplay(baseMonth, 1, 'gregorian')
      expect(result).toHaveLength(1)
      expect(result[0]).toEqual({ year: 2023, month: 1, day: 1 })
    })

    it('returns consecutive months crossing year boundary', () => {
      const baseMonth = { year: 2023, month: 12, day: 1 }
      const result = getMonthsToDisplay(baseMonth, 3, 'gregorian')
      expect(result).toHaveLength(3)
      expect(result).toEqual([
        { year: 2023, month: 12, day: 1 },
        { year: 2024, month: 1, day: 1 },
        { year: 2024, month: 2, day: 1 }
      ])
    })
  })

  describe('getWeekBounds', () => {
    // 24 Azar 1405 is Tuesday, December 15, 2026
    it.each([
      [undefined, 21, 27],
      [6, 21, 27],
      [0, 22, 28],
      [2, 24, 30],
      [3, 18, 24]
    ])(
      'returns the bounds of a Jalali week with weekStart %s',
      (weekStart, from, to) => {
        const azar = (day: number) => ({ year: 1405, month: 9, day })
        expect(getWeekBounds(azar(24), 'jalali', weekStart)).toEqual({
          from: expect.objectContaining(azar(from)),
          to: expect.objectContaining(azar(to))
        })
      }
    )

    it('returns correct bounds for a week in Jan 2023 (English)', () => {
      // Jan 4 2023 is Wednesday. Week starts Sunday Jan 1
      const day = { year: 2023, month: 1, day: 4 }
      const bounds = getWeekBounds(day, 'gregorian')

      expect(bounds.from).toEqual(
        expect.objectContaining({ year: 2023, month: 1, day: 1 })
      )
      expect(bounds.to).toEqual(
        expect.objectContaining({ year: 2023, month: 1, day: 7 })
      )
    })

    it('returns correct bounds for week crossing month (English)', () => {
      // Jan 31 2023 is Tuesday. Week starts Sunday Jan 29, ends Sat Feb 4
      const day = { year: 2023, month: 1, day: 31 }
      const bounds = getWeekBounds(day, 'gregorian')

      expect(bounds.from).toEqual(
        expect.objectContaining({ year: 2023, month: 1, day: 29 })
      )
      expect(bounds.to).toEqual(
        expect.objectContaining({ year: 2023, month: 2, day: 4 })
      )
    })
  })

  describe('getYearRange', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      // 24 Azar 1405
      vi.setSystemTime(new Date(2026, 11, 15, 12))
    })
    afterEach(() => {
      vi.useRealTimers()
    })

    it.each([
      ['gregorian', 1900, 2056],
      ['jalali', 1300, 1435]
    ] as const)(
      'has every %s year from %i until 30 years from now',
      (calendarSystem, first, last) => {
        expect(getYearRange(first, 12, calendarSystem)).toEqual(
          Array.from({ length: last - first + 1 }, (_, i) => first + i)
        )
      }
    )
  })

  describe('getMonths', () => {
    it('returns array 1-12', () => {
      expect(getMonths()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    })
  })

  describe('getWeekNumber', () => {
    // ISO 8601: weeks start on Monday, and week 1 has the first Thursday
    it.each([
      ['2023-01-01', 52], // Sunday, still in the last week of 2022
      ['2023-01-02', 1],
      ['2020-12-31', 53], // 2020 has 53 weeks
      ['2021-01-03', 53],
      ['2021-01-04', 1],
      ['2026-01-01', 1], // Thursday
      ['2024-12-29', 52],
      ['2024-12-30', 1] // Monday, already in the first week of 2025
    ])('returns the ISO week of %s', (date, week) => {
      const [year, month, day] = date.split('-').map(Number)
      expect(getWeekNumber({ year, month, day }, 'gregorian')).toBe(week)
    })
  })
})
