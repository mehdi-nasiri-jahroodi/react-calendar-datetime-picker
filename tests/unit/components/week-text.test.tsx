import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import { de, es, fr, ko } from '@/locales'

const week = {
  from: { year: 2026, month: 4, day: 5 },
  to: { year: 2026, month: 4, day: 11 }
}
const latin = '2026/04/05 - 2026/04/11'
const persian = '۲۰۲۶/۰۴/۰۵ - ۲۰۲۶/۰۴/۱۱'

const languages = [
  ['English', 'en', `Week: ${latin}`],
  ['Persian', 'fa', `هفته: ${persian}`],
  ['German', de, `Woche: ${latin}`],
  ['Spanish', es, `Semana: ${latin}`],
  ['French', fr, `Semaine: ${latin}`],
  ['Korean', ko, `주간: ${latin}`],
  // The numerals don't decide the language
  [
    'German with Persian numerals',
    { ...de, numbers: 'persian' },
    `Woche: ${persian}`
  ],
  [
    'a language without the word',
    { ...de, labels: { ...de.labels, week: undefined } },
    `Week: ${latin}`
  ]
] as const

describe('the text of a selected week', () => {
  it.each(languages)('is in %s in the input', (_name, locale, text) => {
    render(<DtPicker type='week' locale={locale} initValue={week} />)
    expect(screen.getByRole('textbox')).toHaveValue(text)
  })

  it.each(languages)('is in %s in onChange', (_name, locale, text) => {
    const onChange = vi.fn()
    const { container } = render(
      <DtCalendar
        type='week'
        locale={locale}
        initValue={{ from: '2026/04/05', to: '2026/04/11' }}
        onChange={onChange}
      />
    )
    // The strings are converted
    expect(onChange).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      text
    )

    onChange.mockClear()
    fireEvent.click(container.querySelector('[aria-selected="true"]')!)
    expect(onChange.mock.lastCall?.[2]).toBe(text)
  })

  it('is converted for DtPicker too', () => {
    const onChange = vi.fn()
    render(
      <DtPicker
        type='week'
        locale={de}
        initValue={{ from: '2026/04/05', to: '2026/04/11' }}
        onChange={onChange}
      />
    )
    expect(onChange.mock.lastCall?.[2]).toBe(`Woche: ${latin}`)
  })

  it('can be customized', () => {
    render(
      <DtPicker
        type='week'
        initValue={week}
        customization={{ translations: { labels: { week: 'Sprint' } } }}
      />
    )
    expect(screen.getByRole('textbox')).toHaveValue(`Sprint: ${latin}`)
  })
})
