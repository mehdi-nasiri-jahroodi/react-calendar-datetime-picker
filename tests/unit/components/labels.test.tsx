import type { ComponentProps } from 'react'
import { describe, it, expect } from 'vitest'
import { render, fireEvent, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import { getTranslations } from '@/utils/translations'
import { de } from '@/locales/de'
import { es } from '@/locales/es'
import { fr } from '@/locales/fr'
import { ko } from '@/locales/ko'

type PickerProps = ComponentProps<typeof DtPicker>

const setupPicker = (props: Partial<PickerProps> = {}) => {
  const { container } = render(<DtPicker {...(props as PickerProps)} />)
  const input = container.querySelector('input')!
  fireEvent.click(input)
  // The dialog stays hidden in jsdom, which has no layout to position it
  return { input, dialog: screen.getByRole('dialog', { hidden: true }) }
}

const labelOf = (selector: string) =>
  document.querySelector(selector)?.getAttribute('aria-label')

const addedLabels = [
  'selectDate',
  'selectDateRange',
  'selectMultipleDates',
  'selectWeek',
  'openCalendar',
  'hour',
  'minute',
  'amPm'
] as const

describe('screen reader labels', () => {
  it.each([
    ['en', 'en'],
    ['fa', 'fa'],
    ['de', de],
    ['es', es],
    ['fr', fr],
    ['ko', ko]
  ] as const)('come from the %s translations', (_name, locale) => {
    const { labels } = getTranslations(locale)
    addedLabels.forEach((label) => expect(labels[label]).toBeTruthy())

    const { input, dialog } = setupPicker({
      locale,
      withTime: true,
      dateFormat: 'YYYY/MM/DD hh:mm A'
    })
    expect(input).toHaveAttribute('aria-label', labels.selectDate)
    expect(input).toHaveAttribute('placeholder', labels.selectDate)
    expect(dialog).toHaveAttribute('aria-label', labels.selectDate)
    expect(labelOf('.calendar-picker-toggle')).toBe(labels.openCalendar)
    expect(labelOf('.time-selector-hour')).toBe(labels.hour)
    expect(labelOf('.time-selector-minute')).toBe(labels.minute)
    expect(labelOf('.time-selector-ampm')).toBe(labels.amPm)
  })

  it.each([
    ['single', 'انتخاب تاریخ'],
    ['range', 'انتخاب بازه تاریخ'],
    ['multi', 'انتخاب چند تاریخ'],
    ['week', 'انتخاب هفته']
  ] as const)(
    'name the %s dialog in Persian for the Jalali calendar',
    (type, label) => {
      const { dialog } = setupPicker({ type, calendarSystem: 'jalali' })
      expect(dialog).toHaveAttribute('aria-label', label)
    }
  )

  it('keep a custom placeholder', () => {
    const { input } = setupPicker({ locale: de, placeholder: 'Anreise' })
    expect(input).toHaveAttribute('placeholder', 'Anreise')
    expect(input).toHaveAttribute('aria-label', 'Anreise')
  })

  it('can be customized', () => {
    const { dialog } = setupPicker({
      customization: {
        translations: {
          labels: { ...getTranslations('en').labels, selectDate: 'Pick a day' }
        }
      }
    })
    expect(dialog).toHaveAttribute('aria-label', 'Pick a day')
  })

  it('fall back to the locale when custom translations lack them', () => {
    const labels = { ...getTranslations(de).labels, clear: 'Weg' }
    addedLabels.forEach((label) => delete labels[label])
    const { dialog } = setupPicker({
      locale: de,
      withTime: true,
      customization: { translations: { labels } }
    })
    expect(dialog).toHaveAttribute('aria-label', 'Datum auswählen')
    expect(labelOf('.time-selector-hour')).toBe('Stunde')
  })

  it.each(['gregorian', 'jalali'] as const)(
    'mark the start of an unfinished range as selected (%s)',
    (calendarSystem) => {
      const day =
        calendarSystem === 'jalali'
          ? { year: 1405, month: 9, day: 24 }
          : { year: 2026, month: 12, day: 15 }
      render(
        <DtCalendar
          type='range'
          calendarSystem={calendarSystem}
          initValue={{ from: day, to: null }}
        />
      )
      const selected = document.querySelectorAll('[aria-selected=true]')
      expect([...selected].map((cell) => cell.id)).toEqual([
        `day-${day.year}-${day.month}-${day.day}`
      ])
      // The start keeps its own style
      expect(selected[0]).not.toHaveClass('calendar-day-selected')
      expect(selected[0]).toHaveClass('calendar-day-range-start')
    }
  )
})
