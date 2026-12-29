import { describe, it, expect } from 'vitest'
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

      // First day should be 1
      const firstWeek = grid[0]
      const firstDay = firstWeek.find((d) => d.day === 1 && d.isCurrentMonth)
      expect(firstDay).toBeDefined()
      expect(firstDay?.day).toBe(1)

      // Check total days in current month
      const currentMonthDays = grid.flat().filter((d) => d.isCurrentMonth)
      expect(currentMonthDays.length).toBe(31)
    })

    it('generates correct grid for Farvardin 1402 (Persian)', () => {
      // 1 Farvardin 1402 is roughly 21 March 2023
      const month: Day = { year: 1402, month: 1, day: 1 }
      const grid = generateCalendarGrid(month, 'jalali')

      expect(grid.length).toBe(6)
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
    it('returns range for Gregorian', () => {
      const years = getYearRange(2023, 12, 'gregorian')
      expect(years[0]).toBe(1900)
      expect(years.length).toBeGreaterThan(100)
    })

    it('returns range for Jalali', () => {
      const years = getYearRange(1402, 12, 'jalali')
      expect(years[0]).toBe(1300)
      expect(years.length).toBeGreaterThan(100)
    })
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
