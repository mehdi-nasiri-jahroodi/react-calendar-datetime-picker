import { describe, it, expect } from 'vitest'
import { act, render, fireEvent, screen } from '@testing-library/react'
import { DtPicker, DtCalendar } from '../../../src'
import type { CalendarTranslations } from '../../../src'
import { de } from '@/locales/de'
import { es } from '@/locales/es'
import { fr } from '@/locales/fr'
import { ko } from '@/locales/ko'

const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))

describe('Jalali calendar in every locale', () => {
  // 1405/10/09 is a Wednesday, the fifth day of a week starting on Saturday
  const jalaliDay = { year: 1405, month: 10, day: 9 }

  it.each([
    [undefined, 'rtl', 'ش', 'چ', 'دی', '۱۴۰۵', 'امروز'],
    ['fa', 'rtl', 'ش', 'چ', 'دی', '۱۴۰۵', 'امروز'],
    ['en', 'ltr', 'Sa', 'We', 'Dey', '1405', 'Today'],
    [de, 'ltr', 'Sa', 'Mi', 'Dey', '1405', 'Heute'],
    [es, 'ltr', 'Sá', 'Mi', 'Dey', '1405', 'Hoy'],
    [fr, 'ltr', 'Sa', 'Me', 'Dey', '1405', "Aujourd'hui"],
    [ko, 'ltr', '토', '수', 'Dey', '1405', '오늘']
  ] as const)(
    'locale %#',
    async (locale, dir, saturday, wednesday, month, year, today) => {
      render(
        <DtPicker
          calendarSystem='jalali'
          locale={locale}
          initValue={jalaliDay}
          todayBtn
        />
      )
      const text = (selector: string) =>
        document.querySelector(selector)?.textContent
      expect(document.querySelector('.calendar-picker')).toHaveAttribute(
        'dir',
        dir
      )

      fireEvent.click(document.querySelector('.calendar-picker-input')!)
      await wait()
      expect(document.querySelector('.calendar-core')).toHaveAttribute(
        'dir',
        dir
      )
      expect(text('.calendar-month-btn')).toBe(month)
      expect(text('.calendar-year-btn')).toBe(year)
      expect(text('.calendar-today-btn')).toBe(today)

      const cell = document.querySelector('[id="day-1405-10-9"]')!
      const column = Array.from(cell.parentElement!.children).indexOf(cell)
      const names = screen
        .getAllByRole('columnheader')
        .map((name) => name.textContent)
      expect(names[0]).toBe(saturday)
      expect(names[column]).toBe(wednesday)

      // The left arrow follows the direction on the screen
      expect(cell).toHaveFocus()
      fireEvent.keyDown(cell, { key: 'ArrowLeft' })
      await wait()
      expect(document.activeElement?.id).toBe(
        `day-1405-10-${dir === 'rtl' ? 10 : 8}`
      )
    }
  )
})

describe('a language of the app itself', () => {
  const nl = {
    ...de,
    weekdays: ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'],
    labels: { ...de.labels, today: 'Vandaag', hour: undefined }
  } satisfies CalendarTranslations
  delete nl.labels.hour

  it('is shown, with English for missing labels', () => {
    render(<DtCalendar locale={nl} todayBtn withTime />)
    expect(screen.getByText('Vandaag')).toBeInTheDocument()
    expect(screen.getByText('wo')).toBeInTheDocument()
    expect(document.querySelector('.time-selector-hour')).toHaveAttribute(
      'aria-label',
      'Hour'
    )
  })
})
