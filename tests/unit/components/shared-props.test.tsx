/**
 * Props that DtCalendar and DtPicker share. The expected results are the
 * descriptions on the API Reference page of the docs.
 */
import type { ComponentProps } from 'react'
import { beforeAll, describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import { de } from '@/locales'

type Props = ComponentProps<typeof DtCalendar> & ComponentProps<typeof DtPicker>

const december = (day: number) => ({ year: 2026, month: 12, day })
const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const cell = (day: number, month = 12, year = 2026) =>
  query(`[id^="day-${year}-${month}-${day}-"]`)

beforeAll(() => {
  // jsdom has no layout, so it can't scroll the list of years
  Element.prototype.scrollTo = () => {}
})

describe.each([
  ['DtCalendar', DtCalendar, '.react-calendar-datetime-picker'],
  ['DtPicker', DtPicker, '[role=dialog]']
] as const)('%s', (name, Component, root) => {
  const setup = (props: Partial<Props> = {}) => {
    render(<Component {...({ initValue: december(9), ...props } as Props)} />)
    if (name === 'DtPicker') fireEvent.click(screen.getByRole('textbox'))
  }

  it('adds calenderModalClass to the calendar', () => {
    setup({ calenderModalClass: 'my-calendar' })
    expect(query(root)).toHaveClass('my-calendar')
  })

  it('uses the dark theme only with dark', () => {
    setup()
    expect(query(root)).not.toHaveAttribute('data-theme')
  })

  it('uses the dark theme with dark', () => {
    setup({ dark: true })
    expect(query(root)).toHaveAttribute('data-theme', 'dark')
  })

  it.each([
    [undefined, true],
    [true, true],
    [false, false]
  ])(
    'with enlargeSelectedDay %s, the selected day is larger: %s',
    (enlargeSelectedDay, isLarger) => {
      setup({ enlargeSelectedDay })
      expect(cell(9)).toHaveClass('calendar-day-selected')
      expect(cell(9).classList.contains('calendar-day-selected-enlarged')).toBe(
        isLarger
      )
      expect(cell(10)).not.toHaveClass('calendar-day-selected-enlarged')
    }
  )

  describe('events', () => {
    it('runs onDateSelect with the clicked day, before onChange', () => {
      const onDateSelect = vi.fn()
      const onChange = vi.fn()
      setup({ onDateSelect, onChange })
      fireEvent.click(cell(15))

      expect(onDateSelect.mock.calls).toEqual([[december(15)]])
      expect(onChange).toHaveBeenCalledTimes(1)
      expect(onDateSelect.mock.invocationCallOrder[0]).toBeLessThan(
        onChange.mock.invocationCallOrder[0]
      )
    })

    it('runs onDateSelect with only the clicked day of a range', () => {
      const onDateSelect = vi.fn()
      setup({ type: 'range', initValue: null, onDateSelect } as Partial<Props>)
      const [first, second] = document.querySelectorAll<HTMLElement>(
        '.calendar-day:not(.calendar-day-other-month)'
      )
      fireEvent.click(first)
      fireEvent.click(second)
      expect(onDateSelect.mock.calls.map(([day]) => day.day)).toEqual([1, 2])
    })

    it('runs onDateSelect with the clicked day of a week', () => {
      const onDateSelect = vi.fn()
      setup({
        type: 'week',
        initValue: { from: december(6), to: december(12) },
        onDateSelect
      } as Partial<Props>)
      fireEvent.click(cell(16))
      expect(onDateSelect.mock.calls).toEqual([[december(16)]])
    })

    it('runs the events of the month and year view', () => {
      const onViewChange = vi.fn()
      const onMonthSelect = vi.fn()
      const onYearSelect = vi.fn()
      setup({ onViewChange, onMonthSelect, onYearSelect })

      fireEvent.click(screen.getByRole('button', { name: '2026' }))
      expect(onViewChange).toHaveBeenLastCalledWith('years')
      fireEvent.click(screen.getByRole('gridcell', { name: '2025' }))
      expect(onYearSelect.mock.calls).toEqual([[2025]])
      expect(onViewChange).toHaveBeenLastCalledWith('months')
      fireEvent.click(screen.getByRole('gridcell', { name: 'May' }))
      expect(onMonthSelect.mock.calls).toEqual([[5]])
      expect(onViewChange).toHaveBeenLastCalledWith('calendar')

      expect(screen.getByRole('grid', { name: 'May 2025' })).toBeInTheDocument()
    })

    it.each([
      [
        'the next button',
        'next',
        () => fireEvent.click(screen.getByTitle('next'))
      ],
      [
        'the previous button',
        'prev',
        () => fireEvent.click(screen.getByTitle('previous'))
      ],
      [
        'Page Down',
        'next',
        () => fireEvent.keyDown(cell(9), { key: 'PageDown' })
      ],
      ['Page Up', 'prev', () => fireEvent.keyDown(cell(9), { key: 'PageUp' })],
      [
        'Ctrl + Right',
        'next',
        () => fireEvent.keyDown(cell(9), { key: 'ArrowRight', ctrlKey: true })
      ],
      [
        'Ctrl + Left',
        'prev',
        () => fireEvent.keyDown(cell(9), { key: 'ArrowLeft', ctrlKey: true })
      ]
    ])('runs onMonthNavigate with %s', (_name, direction, navigate) => {
      const onMonthNavigate = vi.fn()
      setup({ onMonthNavigate })
      navigate()
      expect(onMonthNavigate.mock.calls).toEqual([[direction]])
      expect(
        screen.getByRole('grid', {
          name: direction === 'next' ? 'January 2027' : 'November 2026'
        })
      ).toBeInTheDocument()
    })

    it.each([
      [
        'the Today button',
        () => fireEvent.click(screen.getByRole('button', { name: 'Today' }))
      ],
      ['the T key', () => fireEvent.keyDown(cell(9), { key: 't' })]
    ])('runs onGoToToday with %s, without selecting', (_name, goToToday) => {
      const onGoToToday = vi.fn()
      const onChange = vi.fn()
      setup({ todayBtn: true, onGoToToday, onChange })
      goToToday()
      expect(onGoToToday).toHaveBeenCalledTimes(1)
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  describe('the text of a range in onChange', () => {
    it.each([
      ['English', 'en', 'From 2026/12/10 To 2026/12/12'],
      ['German', de, 'Von 2026/12/10 Bis 2026/12/12'],
      ['Persian', 'fa', 'از ۲۰۲۶/۱۲/۱۰ تا ۲۰۲۶/۱۲/۱۲']
    ] as const)('is in %s', (_name, locale, text) => {
      const onChange = vi.fn()
      setup({
        type: 'range',
        locale,
        // The strings are converted, which runs onChange
        initValue: { from: '2026/12/10', to: '2026/12/12' },
        onChange
      } as Partial<Props>)
      expect(onChange.mock.lastCall?.[2]).toBe(text)

      onChange.mockClear()
      fireEvent.click(cell(10))
      fireEvent.click(cell(12))
      expect(onChange.mock.lastCall?.[2]).toBe(text)
    })

    it('uses customized labels', () => {
      const onChange = vi.fn()
      setup({
        type: 'range',
        initValue: { from: '2026/12/10', to: '2026/12/12' },
        customization: {
          translations: { labels: { from: 'Check-in', to: 'Check-out' } }
        },
        onChange
      } as Partial<Props>)
      expect(onChange.mock.lastCall?.[2]).toBe(
        'Check-in 2026/12/10 Check-out 2026/12/12'
      )
    })
  })
})
