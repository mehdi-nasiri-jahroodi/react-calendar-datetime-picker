import { useState, type ComponentType } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day, Multi, Range } from '@/types'
import { endOfDay, isBefore, startOfDay } from '@/utils/date-comparison'

const day = (month: number, day: number): Day => ({ year: 2026, month, day })
const click = (month: number, day: number) =>
  fireEvent.click(document.querySelector(`[id^="day-2026-${month}-${day}-"]`)!)
const next = () =>
  fireEvent.click(document.querySelector('.calendar-nav-next')!)
const titles = () =>
  [
    ...document.querySelectorAll('.calendar-month-btn, .calendar-month-title')
  ].map((title) => title.textContent)

describe('a value that the app changes in onChange', () => {
  it('stays on the month when multiple dates are sorted', () => {
    const App = () => {
      const [dates, setDates] = useState<Multi>([day(3, 5), day(5, 10)])
      return (
        <DtCalendar
          type='multi'
          initValue={dates}
          onChange={(value) =>
            setDates([...value!].sort((a, b) => (isBefore(a, b) ? -1 : 1)))
          }
        />
      )
    }
    render(<App />)
    next()
    click(4, 10)
    expect(titles()).toEqual(['April'])
  })

  it('stays on the month of the end when a range gets full days', () => {
    const App = () => {
      const [range, setRange] = useState<Range>({ from: day(1, 20), to: null })
      return (
        <DtCalendar
          type='range'
          withTime
          initValue={range}
          onChange={(value) =>
            setRange({
              from: startOfDay(value!.from),
              to: value!.to && endOfDay(value!.to)
            })
          }
        />
      )
    }
    render(<App />)
    next()
    click(2, 10)
    expect(titles()).toEqual(['February'])
  })

  it('keeps both months when the time is rounded', () => {
    const App = () => {
      const [date, setDate] = useState<Day>({
        ...day(3, 5),
        hour: 10,
        minute: 7
      })
      return (
        <DtCalendar
          withTime
          numberOfMonths={2}
          initValue={date}
          onChange={(value) => setDate({ ...value!, minute: 0 })}
        />
      )
    }
    render(<App />)
    click(4, 10)
    expect(titles()).toEqual(['March 2026', 'April 2026'])
  })

  it('still goes to a value that is not visible', () => {
    const { rerender } = render(
      <DtCalendar type='multi' initValue={[day(3, 5)]} />
    )
    rerender(<DtCalendar type='multi' initValue={[day(7, 1), day(8, 1)]} />)
    expect(titles()).toEqual(['July'])
  })
})

describe('the times of presets', () => {
  const setup = (range: Range) => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        presetRanges={{
          last7days: true,
          last30days: true,
          custom: [{ label: 'Custom', range }]
        }}
        onChange={onChange}
      />
    )
    return (label: string) => {
      fireEvent.click(screen.getByText(label))
      return onChange.mock.lastCall![0]
    }
  }
  const fullDays = {
    from: expect.objectContaining({ hour: 0, minute: 0 }),
    to: expect.objectContaining({ hour: 23, minute: 59 })
  }

  it.each(['Last 7 days', 'Last 30 days', 'Custom'])(
    'are full days: %s',
    (label) => {
      const select = setup({ from: day(1, 1), to: day(3, 31) })
      expect(select(label)).toEqual(fullDays)
    }
  )

  it('are kept when the preset has its own', () => {
    const range = {
      from: { ...day(1, 1), hour: 9, minute: 0 },
      to: { ...day(3, 31), hour: 17, minute: 30 }
    }
    expect(setup(range)('Custom')).toEqual(range)
  })
})

it('shows the same time in the input and the calendar without a time', () => {
  const onChange = vi.fn()
  render(
    <DtPicker
      withTime
      showTimeInput
      initValue={day(5, 9)}
      onChange={onChange}
    />
  )
  const input = screen.getByRole('textbox')
  expect(input).toHaveValue('2026/05/09 00:00')
  expect(onChange).not.toHaveBeenCalled()
  fireEvent.click(input)
  click(5, 12)
  expect(input).toHaveValue('2026/05/12 00:00')
})

describe('an initValue without times', () => {
  const setup = (type: 'range' | 'week', value: Range) => {
    const onChange = vi.fn()
    const Calendar = DtCalendar as ComponentType<Record<string, unknown>>
    render(
      <Calendar withTime type={type} initValue={value} onChange={onChange} />
    )
    return onChange
  }
  const times = () =>
    [...document.querySelectorAll('select')].map(({ value }) => Number(value))
  const fullDays = {
    from: expect.objectContaining({ hour: 0, minute: 0 }),
    to: expect.objectContaining({ hour: 23, minute: 59 })
  }

  it('includes the whole last day of a range, also for the next range', () => {
    const onChange = setup('range', { from: day(5, 5), to: day(5, 8) })
    expect(times()).toEqual([0, 0, 23, 59])
    // The app gets the completed value once, like for a part of a week
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.lastCall![0]).toEqual(fullDays)
    click(5, 11)
    click(5, 14)
    expect(onChange.mock.lastCall![0]).toEqual(fullDays)
  })

  it('includes the whole last day of a week, also for the next week', () => {
    const onChange = setup('week', { from: day(5, 3), to: day(5, 9) })
    expect(times()).toEqual([0, 0, 23, 59])
    click(5, 14)
    expect(onChange.mock.lastCall![0]).toEqual(fullDays)
  })

  it('is valid on one day when only the start has a time', () => {
    setup('range', {
      from: { ...day(5, 5), hour: 10, minute: 0 },
      to: day(5, 5)
    })
    expect(times()).toEqual([10, 0, 23, 59])
  })

  it('is reported once when the app does not store the times', () => {
    const onChange = vi.fn()
    const withoutTime = ({ year, month, day }: Day) => ({ year, month, day })
    const App = () => {
      const [range, setRange] = useState<Range>({
        from: day(5, 5),
        to: day(5, 8)
      })
      return (
        <DtCalendar
          type='range'
          withTime
          initValue={range}
          onChange={(value) => {
            onChange(value)
            setRange({
              from: withoutTime(value!.from),
              to: value!.to && withoutTime(value!.to)
            })
          }}
        />
      )
    }
    render(<App />)
    expect(onChange).toHaveBeenCalledTimes(1)
    click(5, 11)
    click(5, 14)
    expect(onChange).toHaveBeenCalledTimes(3)
    expect(onChange.mock.lastCall![0]).toEqual(fullDays)
  })
})

describe('the end of an initValue in text', () => {
  it.each([
    ['ISO date', {}, '2026-05-05', '2026-05-08', [23, 59]],
    ['ISO date and time', {}, '2026-05-05', '2026-05-08T00:00', [0, 0]],
    [
      'dateFormat',
      { dateFormat: 'DD/MM/YYYY' },
      '05/05/2026',
      '08/05/2026',
      [23, 59]
    ],
    [
      'dateFormat with a time',
      { dateFormat: 'DD/MM/YYYY HH:mm' },
      '05/05/2026 00:00',
      '08/05/2026 00:00',
      [0, 0]
    ],
    [
      'Jalali date',
      { calendarSystem: 'jalali' },
      '1405/02/15',
      '1405/02/18',
      [23, 59]
    ],
    [
      'Gregorian date in a Jalali calendar',
      { calendarSystem: 'jalali' },
      '2026-05-05',
      '2026-05-08',
      [23, 59]
    ],
    [
      'Persian numerals with a time',
      { calendarSystem: 'jalali' },
      '۱۴۰۵/۰۲/۱۵ ۰۰:۰۰',
      '۱۴۰۵/۰۲/۱۸ ۰۰:۰۰',
      [0, 0]
    ]
  ] as const)('%s', (_name, props, from, to, end) => {
    for (const type of ['range', 'week'] as const) {
      const onError = vi.fn()
      const Calendar = DtCalendar as ComponentType<Record<string, unknown>>
      const { unmount } = render(
        <Calendar
          withTime
          type={type}
          initValue={{ from, to }}
          onError={onError}
          {...props}
        />
      )
      const times = [...document.querySelectorAll('select')].map((select) =>
        Number(select.value)
      )
      expect(times).toEqual([0, 0, ...end])
      unmount()
    }
  })
})
