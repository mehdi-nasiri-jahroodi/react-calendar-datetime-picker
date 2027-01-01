import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'

// The empty date of .NET, before the first year of the Jalali calendar
const old = new Date('0001-01-01T00:00:00')

describe.each([
  ['Date', old],
  ['timestamp', old.getTime()]
])('a very old %s in the Jalali calendar', (_name, value) => {
  it.each([
    ['minDate', { constraints: { minDate: value } }],
    ['maxDate', { constraints: { maxDate: value } }],
    ['disabledDates', { constraints: { disabledDates: [value] } }],
    ['initValue', { initValue: value }],
    ['initValue', { type: 'range', initValue: { from: value, to: null } }],
    ['initValue', { type: 'week', initValue: value }]
  ])('is reported in %s, and does not crash', (field, props) => {
    const onError = vi.fn()
    render(
      <DtCalendar
        calendarSystem='jalali'
        onError={onError}
        {...(props as object)}
      />
    )
    expect(document.querySelector('[role=grid]')).toBeInTheDocument()
    expect(onError.mock.calls[0][0][0].field).toContain(field)
  })
})

it('is a limit in the Gregorian calendar', () => {
  const onError = vi.fn()
  render(<DtCalendar constraints={{ minDate: old }} onError={onError} />)
  expect(onError).not.toHaveBeenCalled()
})
