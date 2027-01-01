import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '../../../src/components/DtCalendar'
import { DtPicker } from '../../../src/components/DtPicker'
import { normalizeInitValueWithErrors } from '../../../src/utils/normalize'

const december = (day: number) => ({ year: 2026, month: 12, day })
const getDay = (container: HTMLElement, day: number) =>
  container.querySelector<HTMLButtonElement>(`[id^="day-2026-12-${day}-"]`)!

describe('focus trap', () => {
  const open = () => {
    const { container } = render(<DtPicker initValue={december(9)} />)
    fireEvent.click(screen.getByRole('textbox'))
    const first = container.querySelector<HTMLElement>('.calendar-nav-prev')!
    return { container, first }
  }

  it.each([9, 20])('moves from December %i to the first button', (day) => {
    const { container, first } = open()
    getDay(container, day).focus()
    fireEvent.keyDown(getDay(container, day), { key: 'Tab' })
    expect(first).toHaveFocus()
  })

  it('moves back from the first button to the focused day', () => {
    const { container, first } = open()
    first.focus()
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(getDay(container, 9)).toHaveFocus()
  })

  it('leaves Tab alone between the first and last element', () => {
    const { container } = open()
    const month = container.querySelector<HTMLElement>('.calendar-month-btn')!
    month.focus()
    expect(fireEvent.keyDown(month, { key: 'Tab' })).toBe(true)
    expect(fireEvent.keyDown(month, { key: 'Tab', shiftKey: true })).toBe(true)
  })
})

describe('week with disabled days', () => {
  it('disables the whole week for mouse and keyboard', () => {
    const onChange = vi.fn()
    const { container } = render(
      <DtCalendar
        type='week'
        initValue={{ from: december(20), to: december(26) }}
        constraints={{ minDate: december(16) }}
        onChange={onChange}
      />
    )
    expect(getDay(container, 17)).toBeDisabled()
    fireEvent.click(getDay(container, 17))
    fireEvent.keyDown(getDay(container, 20), { key: 'ArrowUp' })
    fireEvent.keyDown(getDay(container, 20), { key: 'Enter' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ from: december(20) })
  })

  it('can not be picked with any of its days when one is disabled', () => {
    const onChange = vi.fn()
    const onDateSelect = vi.fn()
    const { container } = render(
      <DtCalendar
        type='week'
        initValue={{ from: december(6), to: december(12) }}
        constraints={{ disabledDates: [december(16)] }}
        onChange={onChange}
        onDateSelect={onDateSelect}
      />
    )
    // The week of Wednesday 16 is from Sunday 13 to Saturday 19
    for (const day of [13, 14, 15, 16, 17, 18, 19]) {
      expect(getDay(container, day)).toBeDisabled()
      fireEvent.click(getDay(container, day))
    }
    expect(onChange).not.toHaveBeenCalled()
    expect(onDateSelect).not.toHaveBeenCalled()

    fireEvent.click(getDay(container, 22))
    expect(onDateSelect.mock.calls).toEqual([[december(22)]])
    expect(onChange.mock.lastCall?.[0]).toMatchObject({
      from: december(20),
      to: december(26)
    })
  })
})

describe('yesterday preset', () => {
  it('covers the whole day', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        presetRanges={{ yesterday: true }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByText('Yesterday'))
    expect(onChange.mock.lastCall?.[0]).toMatchObject({
      from: { hour: 0, minute: 0 },
      to: { hour: 23, minute: 59 }
    })
  })
})

describe('initValue strings with dateFormat', () => {
  const parse = (
    value: string,
    dateFormat: string,
    calendar: 'gregorian' | 'jalali' = 'gregorian'
  ) =>
    normalizeInitValueWithErrors(
      value,
      calendar,
      'single',
      'initValue',
      undefined,
      dateFormat
    )

  it.each(['05/12/2026', '25/12/2026'])('shows %s unchanged', (value) => {
    render(<DtPicker initValue={value} dateFormat='DD/MM/YYYY' />)
    expect(screen.getByRole('textbox')).toHaveValue(value)
  })

  it('still reads ISO strings', () => {
    expect(parse('2026-12-05', 'DD/MM/YYYY').value).toMatchObject(december(5))
  })

  it('reports impossible dates instead of guessing', () => {
    const { value, errors } = parse('05/13/2026', 'DD/MM/YYYY')
    expect(value).toBeNull()
    expect(errors).toHaveLength(1)
  })

  it('reads Jalali and Gregorian years in the Jalali calendar', () => {
    expect(parse('15/01/1403', 'DD/MM/YYYY', 'jalali').value).toMatchObject({
      year: 1403,
      month: 1,
      day: 15
    })
    expect(parse('2026/12/27', 'YYYY/MM/DD', 'jalali').value).toMatchObject({
      year: 1405,
      month: 10,
      day: 6
    })
  })

  it('does not crash when a token is repeated', () => {
    expect(parse('2026-12-05', 'YYYY YYYY').value).toMatchObject(december(5))
  })
})

describe('initValue NaN', () => {
  it('renders an empty calendar and picker', () => {
    expect(() => {
      render(<DtCalendar initValue={NaN} />)
      render(<DtPicker initValue={NaN} />)
    }).not.toThrow()
  })
})
