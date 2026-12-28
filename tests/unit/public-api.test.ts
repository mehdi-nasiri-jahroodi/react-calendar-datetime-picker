import { describe, expect, it } from 'vitest'
import {
  getDaysInRange,
  getEndOfWeek,
  getStartOfWeek,
  isLeapYear,
  isSameMonth,
  isSameYear,
  type CalendarCustomization
} from '../../src'
import {
  sharedPropGroups,
  sharedProps,
  utilityCategories
} from '../../docs/app/api-reference/apiReference'
import * as library from '../../src'

describe('public API', () => {
  const day = { year: 2025, month: 12, day: 3 }

  it('exports the date helpers of the docs', () => {
    expect(isSameMonth(day, { ...day, day: 30 })).toBe(true)
    expect(isSameYear(day, { ...day, year: 2024 })).toBe(false)
    expect(isLeapYear(2024)).toBe(true)
    expect(getStartOfWeek(day, 1)).toMatchObject({ month: 12, day: 1 })
    expect(getEndOfWeek(day, 1)).toMatchObject({ month: 12, day: 7 })
    expect(getDaysInRange({ from: day, to: { ...day, day: 5 } })).toHaveLength(
      3
    )
  })

  it('documents exactly the exported utilities', () => {
    const documented = utilityCategories.flatMap((category) =>
      category.utilities.map((utility) => utility.name)
    )
    const exported = Object.keys(library).filter((name) => !/^Dt/.test(name))

    expect([...documented].sort()).toEqual(exported.sort())
  })

  it('shows every shared prop once in the API reference', () => {
    const grouped = sharedPropGroups.flatMap((group) => group.props)

    expect([...grouped].sort()).toEqual(
      sharedProps.map((prop) => prop.name).sort()
    )
  })

  it('accepts a single custom label', () => {
    const customization: CalendarCustomization = {
      translations: { labels: { today: 'Now' } }
    }
    expect(customization.translations?.labels?.today).toBe('Now')
  })
})
