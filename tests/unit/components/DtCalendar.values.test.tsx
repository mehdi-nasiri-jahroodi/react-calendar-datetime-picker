import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day, Multi, Range } from '@/types'

const day = (d: number, time: Partial<Day> = {}): Day => ({
  year: 2026,
  month: 12,
  day: d,
  ...time
})

const click = (id: string) =>
  fireEvent.click(document.querySelector(`#day-${id}`)!)

const clickDays = (...days: number[]) =>
  days.forEach((d) => click(`2026-12-${d}`))

const selectedDays = () =>
  [...document.querySelectorAll('[role=gridcell][aria-selected=true]')].map(
    (cell) => cell.id.replace('day-', '')
  )

const rangeStart = () => document.querySelector('.calendar-day-range-start')?.id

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
