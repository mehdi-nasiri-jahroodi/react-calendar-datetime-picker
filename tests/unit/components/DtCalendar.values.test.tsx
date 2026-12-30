import { useState, type ComponentProps } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day, Multi, Range } from '@/types'
import { dayId } from './calendar-helpers'

const day = (d: number, time: Partial<Day> = {}): Day => ({
  year: 2026,
  month: 12,
  day: d,
  ...time
})

const click = (id: string) =>
  fireEvent.click(document.querySelector(`[id^="day-${id}-"]`)!)

const clickDays = (...days: number[]) =>
  days.forEach((d) => click(`2026-12-${d}`))

const selectedDays = () =>
  [...document.querySelectorAll('[role=gridcell][aria-selected=true]')].map(
    (cell) => dayId(cell)?.replace('day-', '')
  )

const rangeStart = () =>
  dayId(document.querySelector('.calendar-day-range-start'))

describe('range value passed back from onChange', () => {
  const setup = (
    initial: Range | null,
    props: { withTime?: boolean; numberOfMonths?: 1 | 2 } = {}
  ) => {
    const onChange = vi.fn()
    const onError = vi.fn()
    const App = () => {
      const [value, setValue] = useState<Range | null>(initial)
      return (
        <DtCalendar
          {...props}
          type='range'
          initValue={value}
          onError={onError}
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
        />
      )
    }
    render(<App />)
    return { onChange, onError }
  }

  it('completes a new range with the second click', () => {
    const { onChange, onError } = setup({ from: day(20), to: day(24) })

    clickDays(10)
    expect(onChange).toHaveBeenLastCalledWith({ from: day(10), to: null })
    expect(rangeStart()).toBe('day-2026-12-10')

    clickDays(12)
    expect(onChange).toHaveBeenLastCalledWith({ from: day(10), to: day(12) })
    expect(selectedDays()).toEqual(['2026-12-10', '2026-12-11', '2026-12-12'])

    expect(onChange).toHaveBeenCalledTimes(2)
    expect(onError).not.toHaveBeenCalled()
  })

  it('keeps the start and end times', () => {
    const { onChange } = setup(
      {
        from: day(20, { hour: 9, minute: 15 }),
        to: day(24, { hour: 14, minute: 30 })
      },
      { withTime: true }
    )
    clickDays(10, 12)
    expect(onChange).toHaveBeenLastCalledWith({
      from: day(10, { hour: 9, minute: 15 }),
      to: day(12, { hour: 14, minute: 30 })
    })
  })

  it('stays on the month where the range was completed', () => {
    setup({ from: day(20), to: day(24) })
    clickDays(28)
    fireEvent.click(document.querySelector('.calendar-nav-next')!)
    click('2027-1-5')
    expect(document.querySelector('.calendar-month-btn')).toHaveTextContent(
      'January'
    )
  })

  it('shows a range without an end and completes it', () => {
    const { onChange } = setup({
      from: { year: 2020, month: 5, day: 10 },
      to: null
    })
    expect(rangeStart()).toBe('day-2020-5-10')
    click('2020-5-12')
    expect(onChange).toHaveBeenLastCalledWith({
      from: { year: 2020, month: 5, day: 10 },
      to: { year: 2020, month: 5, day: 12 }
    })
  })

  it('completes a new range in DtPicker', () => {
    const App = () => {
      const [value, setValue] = useState<Range | null>({
        from: day(20),
        to: day(24)
      })
      return <DtPicker type='range' initValue={value} onChange={setValue} />
    }
    const { container } = render(<App />)
    const input = container.querySelector('input')!
    fireEvent.click(input)
    clickDays(10, 12)
    expect(input.value).toBe('From 2026/12/10 To 2026/12/12')
  })
})

describe('multi value passed back from onChange', () => {
  it('accepts an empty list', () => {
    const onError = vi.fn()
    const App = () => {
      const [value, setValue] = useState<Multi | null>([day(8)])
      return (
        <DtCalendar
          type='multi'
          initValue={value}
          onChange={setValue}
          onError={onError}
        />
      )
    }
    render(<App />)
    clickDays(8)
    expect(selectedDays()).toEqual([])
    clickDays(9)
    expect(selectedDays()).toEqual(['2026-12-9'])
    expect(onError).not.toHaveBeenCalled()
  })
})

describe('Date objects in initValue', () => {
  const range = { from: new Date(2026, 11, 20), to: new Date(2026, 11, 22) }

  it('selects a range', () => {
    const onError = vi.fn()
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        initValue={range}
        onChange={onChange}
        onError={onError}
      />
    )
    expect(selectedDays()).toEqual(['2026-12-20', '2026-12-21', '2026-12-22'])
    expect(onChange).not.toHaveBeenCalled()
    expect(onError).not.toHaveBeenCalled()
  })

  it('selects a range in the Jalali calendar', () => {
    render(
      <DtCalendar
        type='range'
        calendarSystem='jalali'
        initValue={range}
        onChange={vi.fn()}
      />
    )
    expect(selectedDays()).toEqual(['1405-9-29', '1405-9-30', '1405-10-1'])
  })

  it('keeps the time of a range', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        initValue={{
          from: new Date(2026, 11, 20, 9, 15),
          to: new Date(2026, 11, 22, 14, 30)
        }}
        onChange={onChange}
      />
    )
    clickDays(10, 12)
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: day(10, { hour: 9, minute: 15 }),
      to: day(12, { hour: 14, minute: 30 })
    })
  })

  it('selects a week', () => {
    render(
      <DtCalendar
        type='week'
        initValue={{
          from: new Date(2026, 11, 20),
          to: new Date(2026, 11, 26)
        }}
        onChange={vi.fn()}
      />
    )
    expect(selectedDays()).toHaveLength(7)
  })

  it('selects multiple days, also mixed with other formats', () => {
    render(
      <DtCalendar
        type='multi'
        initValue={[new Date(2026, 11, 8), day(10), '2026/12/12']}
        onChange={vi.fn()}
      />
    )
    expect(selectedDays()).toEqual(['2026-12-8', '2026-12-10', '2026-12-12'])
  })

  it('reports an invalid date in a range', () => {
    const onError = vi.fn()
    render(
      <DtCalendar
        type='range'
        initValue={{ from: new Date(2026, 11, 20), to: new Date('invalid') }}
        onChange={vi.fn()}
        onError={onError}
      />
    )
    expect(selectedDays()).toEqual([])
    expect(onError).toHaveBeenCalledWith([
      expect.objectContaining({ field: 'initValue.to' })
    ])
  })

  it.each(['single', 'range', 'multi'] as const)(
    'does not loop when a new %s value is created on every render',
    (type) => {
      const onChange = vi.fn()
      const App = () => {
        const [, setValue] = useState<unknown>()
        const from = new Date(2026, 11, 20)
        const to = new Date(2026, 11, 22)
        const initValue = { single: from, range: { from, to }, multi: [from] }
        const props = {
          type,
          initValue: initValue[type],
          onChange: (next: unknown) => {
            onChange(next)
            // Stop a loop so the test fails instead of hanging
            if (onChange.mock.calls.length < 10) setValue(next)
          }
        } as ComponentProps<typeof DtCalendar>
        return <DtCalendar {...props} calendarSystem='jalali' />
      }
      render(<App />)
      expect(onChange).toHaveBeenCalledTimes(1)
    }
  )
})

describe('without onChange', () => {
  it('DtCalendar still selects days and changes the time', () => {
    render(<DtCalendar initValue={day(20)} withTime />)
    clickDays(15)
    expect(selectedDays()).toEqual(['2026-12-15'])
    fireEvent.change(document.querySelector('.time-selector-hour')!, {
      target: { value: '8' }
    })
    expect(document.querySelector('.time-selector-hour')).toHaveValue('8')
  })

  it.each(['gregorian', 'jalali'] as const)(
    'DtPicker selects a day, closes and clears (%s)',
    (calendarSystem) => {
      const { container } = render(
        <DtPicker
          initValue={new Date(2026, 11, 20)}
          calendarSystem={calendarSystem}
          clearBtn
        />
      )
      const input = container.querySelector('input')!
      fireEvent.click(input)
      click(calendarSystem === 'jalali' ? '1405-9-24' : '2026-12-15')
      expect(input.value).toBe(
        calendarSystem === 'jalali' ? '۱۴۰۵/۰۹/۲۴' : '2026/12/15'
      )
      expect(document.querySelector('[role=dialog]')).toBeNull()
      fireEvent.click(container.querySelector('.calendar-picker-clear')!)
      expect(input.value).toBe('')
    }
  )

  it('completes a range', () => {
    render(<DtCalendar type='range' />)
    const cells = document.querySelectorAll(
      '[role=gridcell]:not(.calendar-day-other-month)'
    )
    fireEvent.click(cells[0])
    fireEvent.click(cells[2])
    expect(selectedDays()).toHaveLength(3)
  })
})
