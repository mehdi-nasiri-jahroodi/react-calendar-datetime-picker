import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { dayId } from './calendar-helpers'

const day = { year: 2023, month: 5, day: 15 }

const selectedDays = () =>
  Array.from(
    document.querySelectorAll('[role=gridcell][aria-selected=true]'),
    dayId
  )

describe('DtCalendar', () => {
  it('shows the month of initValue and selects the day', () => {
    render(<DtCalendar initValue={day} />)
    expect(screen.getByRole('grid', { name: 'May 2023' })).toBeInTheDocument()
    expect(selectedDays()).toEqual(['day-2023-5-15'])
  })

  it('shows the Jalali calendar in Persian', () => {
    // 15 May 2023 is 25 Ordibehesht 1402
    render(
      <DtCalendar calendarSystem='jalali' initValue={new Date(2023, 4, 15)} />
    )
    expect(
      screen.getByRole('grid', { name: 'اردیبهشت ۱۴۰۲' })
    ).toBeInTheDocument()
    expect(selectedDays()).toEqual(['day-1402-2-25'])
  })

  it('selects a range with two clicks', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        initValue={{ from: day, to: day }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByRole('gridcell', { name: '10 May 2023' }))
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: { ...day, day: 10 },
      to: null
    })
    fireEvent.click(screen.getByRole('gridcell', { name: '12 May 2023' }))
    expect(onChange.mock.lastCall?.[0]).toEqual({
      from: { ...day, day: 10 },
      to: { ...day, day: 12 }
    })
    expect(selectedDays()).toEqual([
      'day-2023-5-10',
      'day-2023-5-11',
      'day-2023-5-12'
    ])
  })

  it('gives onChange the day, the date in local time and the text', () => {
    const onChange = vi.fn()
    render(<DtCalendar initValue={day} onChange={onChange} />)
    fireEvent.click(screen.getByRole('gridcell', { name: '20 May 2023' }))
    expect(onChange.mock.calls).toEqual([
      [{ ...day, day: 20 }, new Date(2023, 4, 20), '2023/05/20']
    ])
  })

  it('gives the day of a string in initValue to onChange', () => {
    const onChange = vi.fn()
    render(<DtCalendar initValue='2023-05-15' onChange={onChange} />)
    expect(onChange.mock.calls).toEqual([
      [expect.objectContaining(day), new Date(2023, 4, 15), '2023/05/15']
    ])
  })

  it.each([undefined, null, day])(
    'does not run onChange for the initValue %o',
    (initValue) => {
      const onChange = vi.fn()
      render(<DtCalendar initValue={initValue} onChange={onChange} />)
      expect(onChange).not.toHaveBeenCalled()
    }
  )

  it('reports an invalid initValue and does not show it', () => {
    const onError = vi.fn()
    render(
      <DtCalendar
        initValue={{ year: 2023, month: 2, day: 30 }}
        onError={onError}
      />
    )
    expect(onError).toHaveBeenCalledWith([
      expect.objectContaining({ field: 'initValue' })
    ])
    expect(selectedDays()).toEqual([])
  })

  it('runs onCalenderChange without initValue', () => {
    const onCalenderChange = vi.fn()
    render(<DtCalendar onCalenderChange={onCalenderChange} />)
    fireEvent.click(
      document.querySelector('.calendar-day:not(.calendar-day-other-month)')!
    )
    expect(onCalenderChange).toHaveBeenCalledTimes(1)
    expect(onCalenderChange.mock.calls[0][0]).toMatchObject({ day: 1 })
  })

  it('runs onCalenderChange only when the user changes the value', () => {
    const onCalenderChange = vi.fn()
    // The string is converted, which only runs onChange
    render(
      <DtCalendar
        initValue='2023-05-15'
        onCalenderChange={onCalenderChange}
        onChange={vi.fn()}
      />
    )
    expect(onCalenderChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('gridcell', { name: '20 May 2023' }))
    expect(onCalenderChange).toHaveBeenCalledTimes(1)
    expect(onCalenderChange.mock.calls[0][0]).toMatchObject({ ...day, day: 20 })
  })
})
