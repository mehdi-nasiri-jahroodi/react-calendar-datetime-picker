import fs from 'node:fs'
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
import { documentedTypes } from '../../docs/app/types/documentedTypes'
import { typesContent } from '../../docs/app/types/typesContent'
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

  it('documents exactly the exported types', () => {
    const source = fs.readFileSync('src/index.ts', 'utf8')
    const exported = [...source.matchAll(/export type \{([^}]*)\}/g)].flatMap(
      ([, names]) => names.match(/\w+/g) ?? []
    )

    expect(exported.length).toBeGreaterThan(20)
    expect(documentedTypes.map((type) => type.name).sort()).toEqual(
      exported.sort()
    )
  })

  it('links every type to its definition', () => {
    const sections = typesContent.sections.flatMap((section) => [
      section,
      ...(section.subSections ?? [])
    ])

    for (const { name, href } of documentedTypes) {
      const [page, id] = href.split('#')
      // All texts of a language are on the page Internationalization
      if (page !== '/types') continue
      const code = sections.find((section) => section.id === id)?.interfaceCode
      expect(code, name).toMatch(new RegExp(`(type|interface) ${name}\\b`))
    }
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
