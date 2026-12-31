import { describe, it, expect, vi } from 'vitest'
import { act, render, fireEvent, screen } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'
import type { Day } from '../../../src/types'

const december = (day: number): Day => ({ year: 2026, month: 12, day })
const cell = (day: number, month = 12, year = 2026) =>
  document.querySelector<HTMLElement>(`[id^="day-${year}-${month}-${day}-"]`)!
const selected = () => document.querySelectorAll('.calendar-day-selected')
const press = async (key: string) => {
  fireEvent.keyDown(document.activeElement!, { key })
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
}

describe('initValue outside the constraints', () => {
  it('only rejects the dates of multi that are not allowed', () => {
    const onError = vi.fn()
    const onChange = vi.fn()
    const may = (day: number): Day => ({ year: 2026, month: 5, day })
    render(
      <DtCalendar
        type='multi'
        initValue={[may(5), may(12), may(13)]}
        constraints={{ disabledDates: [may(12)] }}
        onError={onError}
        onChange={onChange}
      />
    )

    // The calendar also opens on the month of the allowed dates
    expect(
      [...selected()].map((element) => element.getAttribute('aria-label'))
    ).toEqual(['5 May 2026', '13 May 2026'])
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][0][0].message).toMatch(/: 2026\/05\/12$/)

    fireEvent.click(screen.getByLabelText('20 May 2026'))
    expect(onChange.mock.lastCall?.[0]).toEqual([
      expect.objectContaining(may(5)),
      expect.objectContaining(may(13)),
      may(20)
    ])
  })

  it.each([DtCalendar, DtPicker])('is reported by %o', (Component) => {
    const onError = vi.fn()
    const getElement = (minDate: string, day = 10) => (
      <Component
        initValue={december(day)}
        constraints={{ minDate }}
        onError={onError}
      />
    )
    const { rerender } = render(getElement('2026-12-01'))
    expect(onError).not.toHaveBeenCalled()

    rerender(getElement('2026-12-15'))
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError).toHaveBeenCalledWith([
      expect.objectContaining({
        type: 'validation',
        field: 'initValue',
        value: december(10),
        message: expect.stringContaining('2026/12/10')
      })
    ])

    // The same error is reported once, another date is a new error
    rerender(getElement('2026-12-15'))
    expect(onError).toHaveBeenCalledTimes(1)
    rerender(getElement('2026-12-15', 11))
    expect(onError).toHaveBeenCalledTimes(2)
  })

  it('leaves the input empty', () => {
    render(
      <DtPicker
        initValue={december(10)}
        constraints={{ minDate: '2026-12-15' }}
      />
    )
    expect(screen.getByRole('textbox')).toHaveValue('')
  })
})

describe('week initValue', () => {
  // December 6 to 12
  const renderWeek = (minDate: string) => {
    const onError = vi.fn()
    render(
      <DtCalendar
        type='week'
        initValue={december(10)}
        constraints={{ minDate }}
        onError={onError}
      />
    )
    return onError
  }

  it('is rejected when one of its days is disabled', () => {
    const onError = renderWeek('2026-12-07')
    expect(selected()).toHaveLength(0)
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('is selected when all of its days are allowed', () => {
    const onError = renderWeek('2026-12-06')
    expect(selected()).toHaveLength(7)
    expect(onError).not.toHaveBeenCalled()
  })
})

describe('PageUp and PageDown', () => {
  it('focus the closest selectable day', async () => {
    render(
      <DtCalendar
        initValue={december(10)}
        constraints={{
          isDateDisabled: ({ month, day }) => month === 1 && day < 13
        }}
      />
    )
    cell(10).focus()
    await press('PageDown')
    expect(cell(13, 1, 2027)).toHaveFocus()
  })

  it('keep the keyboard working in months without selectable days', async () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        initValue={december(10)}
        constraints={{ maxDate: '2026-12-31' }}
        onChange={onChange}
      />
    )
    cell(10).focus()
    await press('PageDown')
    await press('PageDown')
    expect(screen.getByRole('grid')).toHaveFocus()
    expect(screen.getByRole('grid')).toHaveAttribute(
      'aria-activedescendant',
      cell(10, 2, 2027).id
    )
    await press('Enter')
    expect(onChange).not.toHaveBeenCalled()

    await press('PageUp')
    await press('PageUp')
    expect(cell(10)).toHaveFocus()
  })
})
