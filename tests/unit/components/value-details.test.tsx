/**
 * Cases that the other tests missed: for each of them, the code could be broken
 * without a failing test. December 9, 2026 is a Wednesday.
 */
import { useState, type ComponentProps } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day } from '@/types'
import { dayId } from './calendar-helpers'

type Props = ComponentProps<typeof DtCalendar>
type PickerProps = ComponentProps<typeof DtPicker>

const december = (day: number, year = 2026): Day => ({ year, month: 12, day })
const calendar = (props: object) => <DtCalendar {...(props as Props)} />
const picker = (props: object) => <DtPicker {...(props as PickerProps)} />
const cell = (day: number, month = 12, year = 2026) =>
  document.querySelector<HTMLElement>(`[id^="day-${year}-${month}-${day}-"]`)!
const ids = (selector: string) =>
  Array.from(document.querySelectorAll(selector), dayId)
const selected = () => ids('[role=gridcell][aria-selected=true]')
const isOpen = () => screen.queryByRole('dialog') !== null

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 9, 12))
  // jsdom has no layout, so it can't scroll the list of years
  Element.prototype.scrollTo = () => {}
})
afterEach(() => {
  vi.useRealTimers()
})

describe('the same day and month of another year', () => {
  const goTo2025 = () => {
    fireEvent.click(screen.getByRole('button', { name: '2026' }))
    fireEvent.click(screen.getByRole('gridcell', { name: '2025' }))
    fireEvent.click(screen.getByRole('gridcell', { name: 'December' }))
    expect(
      screen.getByRole('grid', { name: 'December 2025' })
    ).toBeInTheDocument()
  }

  it.each([
    ['single', december(9)],
    ['multi', [december(9), december(11)]],
    ['range', { from: december(9), to: december(11) }],
    ['week', { from: december(6), to: december(12) }]
  ])('is not selected for %s', (type, initValue) => {
    render(calendar({ type, initValue }))
    expect(selected()).not.toEqual([])
    goTo2025()
    expect(selected()).toEqual([])
    expect(ids('.calendar-day-range-start, .calendar-day-range-end')).toEqual(
      []
    )
  })

  it('is not today or disabled', () => {
    render(
      calendar({
        initValue: december(1),
        constraints: { disabledDates: [december(9)] }
      })
    )
    expect(ids('.calendar-day-disabled')).toEqual(['day-2026-12-9'])
    goTo2025()
    expect(ids('[aria-current=date], .calendar-day-disabled')).toEqual([])
  })
})

describe('a new initValue', () => {
  it.each([
    [
      'other days',
      [december(9), december(11)],
      ['day-2026-12-9', 'day-2026-12-11']
    ],
    [
      'more days',
      [december(9), december(10), december(12)],
      ['day-2026-12-9', 'day-2026-12-10', 'day-2026-12-12']
    ],
    ['no days', [], []]
  ])('replaces multiple dates with %s', (_name, next, expected) => {
    const { rerender } = render(
      calendar({ type: 'multi', initValue: [december(9), december(10)] })
    )
    expect(selected()).toEqual(['day-2026-12-9', 'day-2026-12-10'])
    rerender(calendar({ type: 'multi', initValue: next }))
    expect(selected()).toEqual(expected)
  })

  it.each([
    ['multi', [december(9)], [december(9)]],
    [
      'range',
      { from: december(9), to: december(10) },
      { from: december(9), to: december(10) }
    ]
  ])('keeps the displayed month for an equal %s', (type, first, second) => {
    const { rerender } = render(calendar({ type, initValue: first }))
    fireEvent.click(screen.getByTitle('next'))
    rerender(calendar({ type, initValue: second }))
    expect(
      screen.getByRole('grid', { name: 'January 2027' })
    ).toBeInTheDocument()
  })

  it.each([
    ['start', { from: december(8), to: december(10) }, [8, 9, 10]],
    ['end', { from: december(9), to: december(11) }, [9, 10, 11]]
  ])('can change only the %s of a range', (_name, next, days) => {
    const { rerender } = render(
      calendar({
        type: 'range',
        initValue: { from: december(9), to: december(10) }
      })
    )
    rerender(calendar({ type: 'range', initValue: next }))
    expect(selected()).toEqual(days.map((day) => `day-2026-12-${day}`))
  })
})

describe('a parent that passes a copy of the value back', () => {
  const Copying = ({ type, start }: { type: string; start: unknown }) => {
    const [value, setValue] = useState(start)
    return calendar({
      type,
      initValue: value,
      onChange: (next: unknown) => setValue(structuredClone(next))
    })
  }

  it.each([
    ['multi', [december(30)], ['day-2027-1-5']],
    [
      'range',
      { from: december(30), to: null },
      [1, 2, 3, 4, 5].map((day) => `day-2027-1-${day}`)
    ]
  ])('keeps the month of the picked day for %s', (type, start, days) => {
    render(<Copying type={type} start={start} />)
    fireEvent.click(screen.getByTitle('next'))
    fireEvent.click(cell(5, 1, 2027))
    expect(
      screen.getByRole('grid', { name: 'January 2027' })
    ).toBeInTheDocument()
    expect(selected().filter((id) => id?.includes('2027'))).toEqual(days)
  })
})

describe('onError', () => {
  const invalid = { year: 2026, month: 2, day: 30 }
  const constraints = { minDate: december(5), maxDate: december(20) }

  it.each([
    [
      'range with an invalid start',
      'range',
      { from: invalid, to: december(9) }
    ],
    ['range with an invalid end', 'range', { from: december(9), to: invalid }],
    ['week with an invalid start', 'week', { from: invalid, to: december(12) }],
    ['week with an invalid end', 'week', { from: december(6), to: invalid }],
    ['list with an invalid day', 'multi', [invalid]]
  ])('reports a %s', (_name, type, initValue) => {
    const onError = vi.fn()
    render(calendar({ type, initValue, onError }))
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][0]).toEqual([
      expect.objectContaining({ field: expect.stringMatching(/^initValue/) })
    ])
  })

  it.each([
    ['range that starts too early', 'range', [4, 9]],
    ['range that ends too late', 'range', [9, 21]],
    ['week that starts too early', 'week', [-1, 5]]
  ])('reports a %s, and does not show it', (_name, type, [first, last]) => {
    const from =
      first < 1 ? { year: 2026, month: 11, day: 29 } : december(first)
    const to = december(last)
    const onError = vi.fn()
    render(
      calendar({
        type,
        constraints,
        onError,
        initValue: { from, to }
      })
    )
    expect(onError).toHaveBeenCalledTimes(1)
    expect(selected()).toEqual([])
  })

  it('reports a list with one day too late, and only shows the other day', () => {
    const onError = vi.fn()
    render(
      calendar({
        type: 'multi',
        constraints,
        onError,
        initValue: [december(9), december(21)]
      })
    )
    expect(onError).toHaveBeenCalledTimes(1)
    expect(selected()).toHaveLength(1)
  })

  it.each([
    ['range', { from: december(5), to: december(20) }, 16],
    ['week', { from: december(6), to: december(12) }, 7],
    ['multi', [december(5), december(20)], 2]
  ])('accepts a %s inside the constraints', (type, initValue, count) => {
    const onError = vi.fn()
    render(calendar({ type, constraints, onError, initValue }))
    expect(onError).not.toHaveBeenCalled()
    expect(selected()).toHaveLength(count)
  })
})

describe('the time of a week', () => {
  it('can be changed for the start and the end', () => {
    const onChange = vi.fn()
    const from = { ...december(6), hour: 9, minute: 0 }
    const to = { ...december(12), hour: 17, minute: 30 }
    render(
      calendar({
        type: 'week',
        withTime: true,
        initValue: { from, to },
        onChange
      })
    )
    const footer = document.querySelector('.calendar-footer')!
    expect(footer).toHaveTextContent('From')
    expect(footer).toHaveTextContent('To')
    const [fromHour, toHour] = screen.getAllByLabelText('Hour')
    expect(fromHour).toHaveDisplayValue('09')
    expect(toHour).toHaveDisplayValue('17')

    fireEvent.change(fromHour, { target: { value: '10' } })
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: { ...from, hour: 10 },
      to
    })
    fireEvent.change(toHour, { target: { value: '18' } })
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: { ...from, hour: 10 },
      to: { ...to, hour: 18 }
    })
  })

  it.each(['single', 'range', 'week'])(
    'is disabled until a %s is selected',
    (type) => {
      render(calendar({ type, withTime: true }))
      const selects = screen.getAllByRole('combobox')
      expect(selects).toHaveLength(type === 'single' ? 2 : 4)
      selects.forEach((select) => expect(select).toBeDisabled())
    }
  )
})

it.each([
  [0, '12:05 AM'],
  [11, '11:05 AM'],
  [12, '12:05 PM'],
  [13, '01:05 PM']
])('shows hour %i as %s', (hour, text) => {
  render(
    picker({
      withTime: true,
      showTimeInput: true,
      dateFormat: 'YYYY/MM/DD hh:mm A',
      initValue: { ...december(9), hour, minute: 5 }
    })
  )
  expect(screen.getByRole('textbox')).toHaveValue(`2026/12/09 ${text}`)
})

describe('today', () => {
  it.each([
    [
      'the Today button',
      () => fireEvent.click(screen.getByRole('button', { name: 'Today' }))
    ],
    ['the T key', () => fireEvent.keyDown(cell(15, 3, 2024), { key: 'T' })]
  ])('is shown and can be focused after %s', (_name, goToToday) => {
    render(
      calendar({ todayBtn: true, initValue: { year: 2024, month: 3, day: 15 } })
    )
    goToToday()
    expect(ids('[aria-current=date]')).toEqual(['day-2026-12-9'])
    expect(
      screen.getByRole('grid', { name: 'December 2026' })
    ).toBeInTheDocument()
  })
})

describe('the keys', () => {
  // fireEvent returns false when the browser should not handle the key too
  it.each([
    ...['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'],
    ...['PageUp', 'PageDown', 'Enter', ' ', 't']
  ])('"%s" does not scroll the page', (key) => {
    render(calendar({ initValue: december(9) }))
    expect(fireEvent.keyDown(cell(9), { key })).toBe(false)
  })

  it.each([
    ['another letter', { key: 'a' }],
    ['Tab', { key: 'Tab' }],
    ['Cmd + Right', { key: 'ArrowRight', metaKey: true }],
    ['Cmd + T', { key: 't', metaKey: true }]
  ])('leave %s to the browser', (_name, event) => {
    render(calendar({ initValue: december(15) }))
    expect(fireEvent.keyDown(cell(15), event)).toBe(true)
    expect(cell(15)).toHaveAttribute('tabindex', '0')
  })

  it('other than Enter do not open the picker', () => {
    render(picker({ initValue: december(9) }))
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'a' })
    expect(isOpen()).toBe(false)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })
    expect(isOpen()).toBe(true)
  })
})

describe('the day that Tab reaches', () => {
  it.each([
    ['single', december(15), 15],
    ['range', { from: december(15), to: december(18) }, 15],
    ['multi', [december(15), december(3)], 15],
    ['week', { from: december(13), to: december(19) }, 13]
  ])('is the selected day of a %s', (type, initValue, day) => {
    render(calendar({ type, initValue }))
    expect(ids('[role=gridcell][tabindex="0"]')).toEqual([`day-2026-12-${day}`])
  })

  it('is in only one of the displayed months', () => {
    render(calendar({ numberOfMonths: 2, initValue: december(15) }))
    const grids = screen.getAllByRole('grid')
    expect(grids.map((grid) => grid.getAttribute('tabindex'))).toEqual([
      '0',
      '-1'
    ])
    expect(ids('[role=gridcell][tabindex="0"]')).toEqual(['day-2026-12-15'])
  })
})

describe('a preset button', () => {
  const custom = [
    { label: 'Trip', range: { from: december(10), to: december(20) } }
  ]
  const trip = () => screen.getByRole('button', { name: 'Trip' })

  it.each([
    ['the same range', december(10), december(20), true],
    ['another start', december(11), december(20), false],
    ['another end', december(10), december(21), false],
    [
      'the start in another month',
      { ...december(10), month: 11 },
      december(20),
      false
    ],
    ['the start in another year', december(10, 2025), december(20), false],
    ['the end in another year', december(10), december(20, 2027), false],
    ['an unfinished range', december(10), null, false]
  ])('for %s is active: %s', (_name, from, to, isActive) => {
    render(
      calendar({
        type: 'range',
        presetRanges: { custom },
        initValue: { from, to }
      })
    )
    expect(trip().classList.contains('calendar-preset-btn-active')).toBe(
      isActive
    )
  })

  it.each([
    ['', undefined, undefined, false],
    ['start is too early', december(11), undefined, true],
    ['end is too late', undefined, december(19), true]
  ])('is disabled when its %s', (_name, minDate, maxDate, isDisabled) => {
    const constraints = {
      ...(minDate && { minDate }),
      ...(maxDate && { maxDate })
    }
    render(calendar({ type: 'range', presetRanges: { custom }, constraints }))
    expect((trip() as HTMLButtonElement).disabled).toBe(isDisabled)
  })
})

it('closes the picker after a week is selected', () => {
  render(picker({ type: 'week', initValue: null }))
  fireEvent.click(screen.getByRole('textbox'))
  fireEvent.click(cell(16))
  expect(isOpen()).toBe(false)
  expect(screen.getByRole('textbox')).toHaveValue(
    'Week: 2026/12/13 - 2026/12/19'
  )
})

it('has inputClass on the element around the input', () => {
  render(picker({ inputClass: 'my-input' }))
  expect(screen.getByRole('textbox').parentElement).toHaveClass('my-input')
})

it('shows the name of each of several months', () => {
  render(calendar({ numberOfMonths: 2, initValue: december(9) }))
  expect(
    Array.from(
      document.querySelectorAll('.calendar-month-title'),
      ({ textContent }) => textContent
    )
  ).toEqual(['December 2026', 'January 2027'])
})
