import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'
import type { Range } from '../../../src'

const day = (d: number, hour?: number, minute?: number) => ({
  year: 2026,
  month: 12,
  day: d,
  ...(hour !== undefined && { hour, minute: minute ?? 0 })
})
const cell = (d: number) =>
  document.querySelector(`[id^="day-2026-12-${d}-"]`) as HTMLButtonElement
const openPicker = () =>
  fireEvent.click(document.querySelector('.calendar-picker-input')!)
const lastValue = (onChange: ReturnType<typeof vi.fn>) =>
  onChange.mock.lastCall?.[0]

describe('changing type or calendarSystem', () => {
  it.each([
    ['single', day(9)],
    ['range', { from: day(9), to: day(11) }],
    ['week', { from: day(6), to: day(12) }]
  ] as const)('DtCalendar switches from %s to multi', (type, initValue) => {
    const onChange = vi.fn()
    const { rerender } = render(
      <DtCalendar type={type as 'single'} initValue={initValue} />
    )
    rerender(
      <DtCalendar type='multi' initValue={[day(9)]} onChange={onChange} />
    )

    expect(cell(9)).toHaveClass('calendar-day-selected')
    fireEvent.click(cell(15))
    expect(lastValue(onChange)).toHaveLength(2)
  })

  it('DtPicker switches from single to multi', () => {
    const { rerender } = render(<DtPicker type='single' initValue={day(9)} />)
    rerender(<DtPicker type='multi' initValue={[day(9), day(10)]} />)
    openPicker()

    expect(cell(9)).toHaveClass('calendar-day-selected')
    expect(cell(10)).toHaveClass('calendar-day-selected')
  })

  it('shows a Jalali year after switching to the Jalali calendar', () => {
    const { rerender } = render(<DtCalendar locale='en' />)
    rerender(<DtCalendar locale='en' calendarSystem='jalali' />)

    const year = document.querySelector('.calendar-year-btn')!.textContent
    expect(Number(year)).toBeLessThan(1700)
  })

  it('keeps the selection when only the calendarSystem alias changes', () => {
    const { rerender } = render(<DtCalendar calendarSystem='gregorian' />)
    const today = document.querySelector('.calendar-day-today') as HTMLElement
    fireEvent.click(today)
    rerender(<DtCalendar calendarSystem='ge' />)

    expect(document.querySelector('.calendar-day-today')).toHaveClass(
      'calendar-day-selected'
    )
  })
})

describe('weekStart in week selection', () => {
  const mondayWeek = {
    from: expect.objectContaining(day(7)),
    to: expect.objectContaining(day(13))
  }

  it.each([9, 13])('DtPicker selects the Monday week of December %i', (d) => {
    const onChange = vi.fn()
    render(
      <DtPicker
        type='week'
        weekStart={1}
        initValue={{ from: day(14), to: day(20) }}
        onChange={onChange}
      />
    )
    openPicker()
    fireEvent.click(cell(d))

    expect(lastValue(onChange)).toEqual(mondayWeek)
  })

  it.each([
    ['DtPicker', DtPicker],
    ['DtCalendar', DtCalendar]
  ])('%s uses weekStart for a single date initValue', (_name, Component) => {
    const onChange = vi.fn()
    render(
      <Component
        type='week'
        weekStart={1}
        initValue={day(9)}
        onChange={onChange}
      />
    )

    expect(lastValue(onChange)).toEqual(mondayWeek)
  })
})

describe('time of a same-day range', () => {
  const setup = (from: number, to: number) => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        initValue={{ from: day(9, from), to: day(9, to) }}
        onChange={onChange}
      />
    )
    const hours = document.querySelectorAll('.time-selector-hour')
    return {
      setHour: (side: 'from' | 'to', hour: number) =>
        fireEvent.change(hours[side === 'from' ? 0 : 1], {
          target: { value: String(hour) }
        }),
      hours: () => {
        const range = lastValue(onChange) as Range
        return [range.from.hour, range.to?.hour]
      }
    }
  }

  it('changes only the end time', () => {
    const { setHour, hours } = setup(8, 17)
    setHour('to', 18)
    expect(hours()).toEqual([8, 18])
  })

  it('changes only the start time', () => {
    const { setHour, hours } = setup(8, 17)
    setHour('from', 10)
    expect(hours()).toEqual([10, 17])
  })

  it('never ends before it starts', () => {
    const { setHour, hours } = setup(8, 17)
    setHour('to', 6)
    expect(hours()).toEqual([8, 8])
    setHour('from', 12)
    expect(hours()).toEqual([12, 12])
  })
})

describe('Jalali calendar', () => {
  const jalali = (year: number, month: number, d: number, hour?: number) => ({
    year,
    month,
    day: d,
    ...(hour !== undefined && { hour, minute: 0 })
  })
  const jalaliCell = (year: number, month: number, d: number) =>
    document.querySelector(`[id^="day-${year}-${month}-${d}-"]`)!

  it('switches from single to multi', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <DtCalendar calendarSystem='jalali' initValue={jalali(1405, 10, 9)} />
    )
    rerender(
      <DtCalendar
        calendarSystem='jalali'
        type='multi'
        initValue={[jalali(1405, 10, 9)]}
        onChange={onChange}
      />
    )
    fireEvent.click(jalaliCell(1405, 10, 15))

    expect(lastValue(onChange)).toHaveLength(2)
  })

  it('rereads a Date initValue when the calendar changes', () => {
    const date = new Date(2026, 11, 30)
    const { rerender } = render(<DtCalendar initValue={date} />)
    rerender(<DtCalendar initValue={date} calendarSystem='jalali' />)
    expect(jalaliCell(1405, 10, 9)).toHaveClass('calendar-day-selected')

    rerender(<DtCalendar initValue={date} calendarSystem='gregorian' />)
    expect(cell(30)).toHaveClass('calendar-day-selected')
  })

  // 1405/10/09 is Wednesday, December 30, 2026
  it.each([
    ['Saturday by default', undefined, 5, 11, [2026, 11, 26], [2027, 0, 1]],
    ['Monday', 1, 7, 13, [2026, 11, 28], [2027, 0, 3]]
  ] as const)(
    'DtPicker starts the week on %s',
    (_name, weekStart, from, to, jsFrom, jsTo) => {
      const onChange = vi.fn()
      render(
        <DtPicker
          calendarSystem='jalali'
          type='week'
          weekStart={weekStart}
          initValue={{ from: jalali(1405, 10, 19), to: jalali(1405, 10, 25) }}
          onChange={onChange}
        />
      )
      openPicker()
      fireEvent.click(jalaliCell(1405, 10, 9))

      const [week, dates] = onChange.mock.lastCall!
      expect(week.from).toMatchObject(jalali(1405, 10, from))
      expect(week.to).toMatchObject(jalali(1405, 10, to))
      expect(dates).toEqual({
        from: new Date(jsFrom[0], jsFrom[1], jsFrom[2]),
        to: new Date(jsTo[0], jsTo[1], jsTo[2], 23, 59)
      })
    }
  )

  it('selects a week across the end of a leap year', () => {
    const onChange = vi.fn()
    render(
      <DtPicker
        calendarSystem='jalali'
        type='week'
        initValue={jalali(1403, 12, 10)}
        onChange={onChange}
      />
    )
    openPicker()
    fireEvent.click(jalaliCell(1403, 12, 30))

    expect(lastValue(onChange).from).toMatchObject(jalali(1403, 12, 25))
    expect(lastValue(onChange).to).toMatchObject(jalali(1404, 1, 1))
  })

  it.each([
    ['a normal day', 1405, 10, 9],
    ['a leap day', 1403, 12, 30]
  ])('edits each time of a same-day range on %s', (_name, y, m, d) => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        calendarSystem='jalali'
        type='range'
        withTime
        initValue={{ from: jalali(y, m, d, 8), to: jalali(y, m, d, 17) }}
        onChange={onChange}
      />
    )
    const hours = document.querySelectorAll('.time-selector-hour')
    const setHour = (index: number, value: string) =>
      fireEvent.change(hours[index], { target: { value } })

    setHour(1, '18')
    expect(lastValue(onChange)).toEqual({
      from: jalali(y, m, d, 8),
      to: jalali(y, m, d, 18)
    })
    setHour(0, '10')
    expect(lastValue(onChange)).toEqual({
      from: jalali(y, m, d, 10),
      to: jalali(y, m, d, 18)
    })
    setHour(1, '6')
    expect(lastValue(onChange).to).toEqual(jalali(y, m, d, 10))
  })
})
