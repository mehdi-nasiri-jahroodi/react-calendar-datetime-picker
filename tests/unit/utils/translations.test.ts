/**
 * The month and weekday names are compared with the ones of the Unicode CLDR,
 * which Intl uses.
 */
import { describe, it, expect, vi } from 'vitest'
import {
  getTranslations,
  mergeTranslations,
  getMonthNamesByCalendarSystem,
  enTranslations,
  faTranslations
} from '@/utils/translations'
import { de, es, fr, ko } from '@/locales'
import type { CalendarUILocale } from '@/types'

const format = (
  language: string,
  options: Intl.DateTimeFormatOptions,
  dates: number[]
) => {
  const formatter = new Intl.DateTimeFormat(language, {
    ...options,
    timeZone: 'UTC'
  })
  return dates.map((date) => formatter.format(date).toLowerCase())
}
const indexes = (length: number) => Array.from({ length }, (_, i) => i)
// The 15th of every month
const gregorianMonths = indexes(12).map((i) => Date.UTC(2026, i, 15))
// Farvardin 1405 starts on March 21, 2026
const jalaliMonths = indexes(12).map((i) => Date.UTC(2026, 3 + i, 5))
// November 1, 2026 is a Sunday
const weekdays = indexes(7).map((i) => Date.UTC(2026, 10, 1 + i))

const lowerCase = (texts: string[]) => texts.map((text) => text.toLowerCase())

const languages = [
  ['en', 'en', enTranslations],
  ['fa', 'fa', faTranslations],
  ['de', de, de],
  ['es', es, es],
  ['fr', fr, fr],
  ['ko', ko, ko]
] as const

describe.each(languages)('%s', (language, locale, translations) => {
  it('has the names of the Gregorian months', () => {
    expect(
      lowerCase(getMonthNamesByCalendarSystem('gregorian', locale))
    ).toEqual(
      format(`${language}-u-ca-gregory`, { month: 'long' }, gregorianMonths)
    )
  })

  it('has the names of the Jalali months, in Latin letters except for fa', () => {
    expect(lowerCase(getMonthNamesByCalendarSystem('jalali', locale))).toEqual(
      format(
        `${language === 'fa' ? 'fa' : 'en'}-u-ca-persian`,
        { month: 'long' },
        jalaliMonths
      )
    )
  })

  it('has short weekdays that start on Sunday', () => {
    const names = format(language, { weekday: 'short' }, weekdays)
    expect(translations.weekdays).toHaveLength(7)
    lowerCase(translations.weekdays).forEach((weekday, i) => {
      expect(names[i].startsWith(weekday)).toBe(true)
    })
  })

  it('has the text direction and numerals of the language', () => {
    expect([translations.direction, translations.numbers]).toEqual(
      language === 'fa' ? ['rtl', 'persian'] : ['ltr', 'latin']
    )
  })

  it('has every text', () => {
    for (const group of ['labels', 'presetRanges'] as const) {
      expect(Object.keys(translations[group]).sort()).toEqual(
        Object.keys(enTranslations[group]).sort()
      )
      for (const text of Object.values(translations[group])) {
        expect(text.trim()).not.toBe('')
      }
    }
  })

  it.each(['gregorian', 'jalali'] as const)(
    'keeps its texts in the %s calendar',
    (calendarSystem) => {
      expect(
        mergeTranslations(
          getTranslations(locale),
          undefined,
          locale,
          calendarSystem
        )
      ).toEqual({
        ...translations,
        months: getMonthNamesByCalendarSystem(calendarSystem, locale)
      })
    }
  )
})

it.each([
  ['en', enTranslations, 'AM', 'PM', 'From', 'To'],
  ['fa', faTranslations, 'ق.ظ', 'ب.ظ', 'از', 'تا'],
  ['de', de, 'AM', 'PM', 'Von', 'Bis'],
  ['es', es, 'AM', 'PM', 'Desde', 'Hasta'],
  ['fr', fr, 'AM', 'PM', 'De', 'À'],
  ['ko', ko, '오전', '오후', '시작', '종료']
] as const)(
  '%s has its words for the time and for a range',
  (_language, { labels }, am, pm, from, to) => {
    expect(labels).toMatchObject({
      am,
      pm,
      from,
      to,
      timeFrom: from,
      timeTo: to
    })
  }
)

describe('getTranslations', () => {
  it('returns English by default', () => {
    expect(getTranslations()).toBe(enTranslations)
  })

  it('returns English for unknown locales, and explains it once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    // JavaScript users can still pass a language that is not built in
    const german = 'de' as unknown as CalendarUILocale
    expect(getTranslations(german)).toBe(enTranslations)
    expect(getTranslations(german)).toBe(enTranslations)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('locale="de" is not built in')
    expect(warn.mock.calls[0][0]).toContain('import { de }')

    getTranslations('ko' as unknown as CalendarUILocale)
    expect(warn.mock.lastCall![0]).toContain('import { ko }')
    expect(warn.mock.lastCall![0]).toContain('locale={ko}')

    getTranslations('it' as unknown as CalendarUILocale)
    expect(warn.mock.lastCall![0]).toContain('an object with your own texts')
    expect(warn.mock.lastCall![0]).not.toContain('import {')
    warn.mockRestore()
  })
})

describe('mergeTranslations', () => {
  it.each([undefined, {}])('changes nothing with %o', (custom) => {
    expect(mergeTranslations(enTranslations, custom)).toEqual(enTranslations)
  })

  it('replaces only the given texts', () => {
    expect(
      mergeTranslations(de, {
        direction: 'rtl',
        labels: { today: 'Jetzt', clear: undefined },
        presetRanges: { yesterday: 'Vortag' }
      })
    ).toEqual({
      ...de,
      direction: 'rtl',
      labels: { ...de.labels, today: 'Jetzt' },
      presetRanges: { ...de.presetRanges, yesterday: 'Vortag' }
    })
  })

  it.each(['gregorian', 'jalali'] as const)(
    'uses your own month names in the %s calendar',
    (calendarSystem) => {
      const months = indexes(12).map((i) => `Month ${i + 1}`)
      expect(
        mergeTranslations(faTranslations, { months }, 'fa', calendarSystem)
          .months
      ).toEqual(months)
    }
  )
})
