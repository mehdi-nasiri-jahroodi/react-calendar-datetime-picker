import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  DtCalendar,
  DtPicker,
  addDays,
  addMonths,
  addYears,
  getEndOfWeek,
  getStartOfWeek,
  subtractDays
} from '../../../src'
import type { Day, Range, Week } from '../../../src/types'

const may = (day: number, time = {}): Day => ({
  year: 2026,
  month: 5,
  day,
  ...time
})
const text = () => screen.getByRole('textbox')

describe('date functions and times', () => {
  it.each([
    ['addDays', addDays],
    ['addMonths', addMonths],
    ['addYears', addYears],
    ['subtractDays', subtractDays]
  ])('%s only returns a time when the day has one', (_name, change) => {
    for (const system of ['gregorian', 'jalali'] as const) {
      const day = { year: system === 'jalali' ? 1405 : 2026, month: 5, day: 6 }
      expect(change(day, 1, system)).not.toHaveProperty('hour')
      expect(change({ ...day, hour: 9, minute: 5 }, 1, system)).toMatchObject({
        hour: 9,
        minute: 5
      })
    }
  })

  it('starts a week at 00:00 and ends it at 23:59', () => {
    expect(getStartOfWeek(may(6), 1)).toEqual(may(4, { hour: 0, minute: 0 }))
    expect(getEndOfWeek(may(6), 1)).toEqual(may(10, { hour: 23, minute: 59 }))
  })

  it('includes the last day of a range made with addDays', () => {
    render(
      <DtPicker
        type='range'
        withTime
        showTimeInput
        initValue={{ from: may(6), to: addDays(may(6), 7) }}
      />
    )
    expect(text()).toHaveValue('From 2026/05/06 00:00 To 2026/05/13 23:59')
  })

  it('includes the last day of a preset made with addDays', () => {
    const onChange = vi.fn()
    const range = { from: may(6), to: addDays(may(6), 7) }
    render(
      <DtCalendar
        type='range'
        withTime
        presetRanges={{ custom: [{ label: 'Next 7 days', range }] }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByText('Next 7 days'))
    expect(onChange.mock.lastCall![0]).toEqual({
      from: may(6, { hour: 0, minute: 0 }),
      to: may(13, { hour: 23, minute: 59 })
    })
  })

  it('gives a week no times without withTime', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='week'
        constraints={{ maxDate: may(31) }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByLabelText('6 May 2026'))
    expect(onChange.mock.lastCall![0]).toEqual({ from: may(3), to: may(9) })
  })
})

describe('a day with a part of a time', () => {
  it.each([
    ['only an hour', { hour: 14 }, '14:00'],
    ['null', { hour: null, minute: null }, '00:00']
  ])('reads %s', (_name, time, expected) => {
    render(<DtPicker withTime showTimeInput initValue={may(6, time)} />)
    expect(text()).toHaveValue(`2026/05/06 ${expected}`)
  })
})

describe('multiple dates with withTime', () => {
  it('shows all dates without a time', () => {
    const onChange = vi.fn()
    render(
      <DtPicker
        type='multi'
        withTime
        showTimeInput
        initValue={[new Date(2026, 4, 5, 10, 30)]}
        onChange={onChange}
      />
    )
    fireEvent.click(text())
    fireEvent.click(screen.getByLabelText('9 May 2026'))
    expect(text()).toHaveValue('2026/05/05,2026/05/09')
    expect(onChange.mock.lastCall![2]).toBe('2026/05/05,2026/05/09')
  })
})

describe('the type of a week', () => {
  // The type check fails here when onChange doesn't accept one of the setters
  function Weeks() {
    const [week, setWeek] = useState<Week | null>(null)
    const [range, setRange] = useState<Range | null>(null)
    return (
      <>
        <DtPicker type='week' initValue={week} onChange={setWeek} />
        <DtCalendar type='week' initValue={range} onChange={setRange} />
      </>
    )
  }

  it('can be Week or Range in the state', () => {
    render(<Weeks />)
    expect(text()).toHaveValue('')
  })
})
