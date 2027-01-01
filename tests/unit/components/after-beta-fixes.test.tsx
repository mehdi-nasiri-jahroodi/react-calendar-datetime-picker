import { createPortal } from 'react-dom'
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Week } from '@/types'
import { parseAndValidateDate, parseDateString } from '@/utils/formatting'
import { normalizeInitValueWithErrors } from '@/utils/normalize'

const may = (day: number, time = {}) => ({ year: 2026, month: 5, day, ...time })
const time = { hour: 14, minute: 5 }

describe('a picker without the time in its input', () => {
  it.each([
    ['DD/MM/YYYY, HH:mm', '09/05/2026'],
    ['YYYY-MM-DDTHH:mm', '2026-05-09'],
    ['DD/MM/YYYY (HH:mm)', '09/05/2026']
  ])('shows only the date of %s', (dateFormat, text) => {
    render(
      <DtPicker withTime dateFormat={dateFormat} initValue={may(9, time)} />
    )
    expect(screen.getByRole('textbox')).toHaveValue(text)
  })
})

describe('initValue text with separators around the time', () => {
  const read = (text: string, dateFormat: string) =>
    normalizeInitValueWithErrors(
      text,
      'gregorian',
      'single',
      'initValue',
      0,
      dateFormat
    ).value

  it.each([
    ['09/05/2026, 14:05', 'DD/MM/YYYY, HH:mm'],
    ['09/05/2026, 14:05:30', 'DD/MM/YYYY, HH:mm'],
    ['09/05/2026 14:05', 'DD/MM/YYYY, HH:mm'],
    ['09/05/2026 - 14:05:00', 'DD/MM/YYYY - HH:mm'],
    ['09/05/2026, 02:05:00 PM', 'DD/MM/YYYY, hh:mm A']
  ])('reads the time of %s with %s', (text, dateFormat) => {
    expect(read(text, dateFormat)).toEqual(may(9, time))
  })

  it.each([
    ['09/05/2026', 'DD/MM/YYYY, HH:mm'],
    // Saved with an older version
    ['09/05/2026,', 'DD/MM/YYYY, HH:mm'],
    ['2026-05-09T', 'YYYY-MM-DDTHH:mm']
  ])('reads the date of %s with %s', (text, dateFormat) => {
    expect(read(text, dateFormat)).toMatchObject(may(9))
  })
})

describe('a picker in a label', () => {
  const open = (picker: React.ReactNode) => {
    const { container } = render(<label>Date {picker}</label>)
    fireEvent.click(screen.getByRole('textbox'))
    return (selector: string) =>
      fireEvent.click(container.ownerDocument.querySelector(selector)!)
  }

  it.each(['.calendar-day-name', '.calendar-core'])(
    'stays open after a click on %s',
    (selector) => {
      const click = open(<DtPicker initValue={may(9)} />)
      click(selector)
      expect(screen.getByRole('dialog')).toBeInTheDocument()
    }
  )

  it('still selects a day and closes', () => {
    open(<DtPicker initValue={may(9)} />)
    fireEvent.click(screen.getByRole('gridcell', { name: /^12 May 2026/ }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('2026/05/12')
  })

  it('does not block a checkbox that a time picker shows outside', () => {
    const TimePicker = () =>
      createPortal(
        <input type='checkbox' aria-label='Outside' />,
        document.body
      )
    open(<DtPicker withTime timePicker={TimePicker} initValue={may(9)} />)
    fireEvent.click(screen.getByLabelText('Outside'))
    expect(screen.getByLabelText('Outside')).toBeChecked()
  })

  it('still opens with a click on the label', () => {
    render(
      <label>
        <span>Date</span> <DtPicker />
      </label>
    )
    fireEvent.click(screen.getByText('Date'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})

describe('initValue of a week', () => {
  const normalize = (value: Week, weekStart = 0) =>
    normalizeInitValueWithErrors(
      value,
      'gregorian',
      'week',
      'initValue',
      weekStart
    )

  it('reports more than 7 days and selects nothing', () => {
    const onError = vi.fn()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { container } = render(
      <DtCalendar
        type='week'
        initValue={{ from: may(6), to: may(20) }}
        onError={onError}
      />
    )
    expect(onError).toHaveBeenCalledWith([
      expect.objectContaining({ type: 'validation', field: 'initValue' })
    ])
    expect(container.querySelectorAll('[aria-selected="true"]')).toHaveLength(0)
  })

  it('completes a part of a week, and keeps the times', () => {
    const { value, errors } = normalize({
      from: may(5, time),
      to: may(7, { hour: 20, minute: 0 })
    })
    expect(errors).toEqual([])
    expect(value).toEqual({
      from: may(3, time),
      to: may(9, { hour: 20, minute: 0 })
    })
  })

  it('uses the week that has most of the days', () => {
    // Sunday to Thursday, in a calendar that starts on Monday
    expect(normalize({ from: may(3), to: may(7) }, 1).value).toEqual({
      from: may(4),
      to: may(10)
    })
  })

  it('keeps 7 days, also with another weekStart', () => {
    const week = { from: may(3), to: may(9) }
    expect(normalize(week).value).toEqual(week)
    expect(normalize(week, 1).value).toEqual(week)
  })
})

describe('Persian numerals in the Gregorian calendar', () => {
  it('are read by the parse functions', () => {
    expect(parseDateString('۲۰۲۶/۰۵/۰۹', 'gregorian')).toEqual(may(9))
    expect(
      parseDateString('۰۹/۰۵/۲۰۲۶ ۱۴:۰۵', 'gregorian', 'DD/MM/YYYY HH:mm')
    ).toEqual(may(9, time))
    expect(parseAndValidateDate('۲۰۲۶/۰۵/۰۹', 'gregorian')).toMatchObject({
      success: true,
      data: may(9)
    })
    expect(parseAndValidateDate('۲۰۲۶/۰۲/۳۰', 'gregorian').success).toBe(false)
  })
})

describe('a week with a time', () => {
  const start = { hour: 0, minute: 0 }
  const end = { hour: 23, minute: 59 }

  it('includes the whole last day of the clicked week', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='week'
        withTime
        constraints={{ maxDate: may(31) }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByLabelText('6 May 2026'))

    const [week, jsDate] = onChange.mock.lastCall!
    expect(week).toEqual({ from: may(3, start), to: may(9, end) })
    expect(jsDate.to).toEqual(new Date(2026, 4, 9, 23, 59))
  })

  it('keeps the times of the previous week', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='week'
        withTime
        initValue={{ from: may(3, time), to: may(9, time) }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByLabelText('13 May 2026'))
    expect(onChange.mock.lastCall![0]).toEqual({
      from: may(10, time),
      to: may(16, time)
    })
  })

  it.each([
    ['a day', may(6)],
    ['text', '2026-05-06'],
    ['a Date with a time', new Date(2026, 4, 6, 10, 30)]
  ])('includes the whole last day when initValue is %s', (_name, initValue) => {
    render(
      <DtPicker type='week' withTime showTimeInput initValue={initValue} />
    )
    expect(screen.getByRole('textbox')).toHaveValue(
      'Week: 2026/05/03 00:00 - 2026/05/09 23:59'
    )
  })
})

describe('a range on one day', () => {
  const range = {
    from: may(9, { hour: 15, minute: 0 }),
    to: may(9, { hour: 10, minute: 0 })
  }

  it('is reported when it ends before it starts', () => {
    const onError = vi.fn()
    render(
      <DtPicker
        type='range'
        withTime
        showTimeInput
        initValue={range}
        onError={onError}
      />
    )
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(onError).toHaveBeenCalledWith([
      expect.objectContaining({
        type: 'validation',
        field: 'initValue',
        message:
          'Invalid range: from (2026/05/09 15:00) is after to (2026/05/09 10:00)'
      })
    ])
  })

  it.each([
    ['without withTime', { withTime: false, initValue: range }],
    [
      'with equal times',
      { withTime: true, initValue: { from: range.from, to: range.from } }
    ]
  ])('is allowed %s', (_name, props) => {
    const onError = vi.fn()
    render(<DtPicker type='range' {...props} onError={onError} />)
    expect(screen.getByRole('textbox')).toHaveValue(
      'From 2026/05/09 To 2026/05/09'
    )
    expect(onError).not.toHaveBeenCalled()
  })

  it('does not end before it starts when a preset has these times', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        presetRanges={{ custom: [{ label: 'Preset', range }] }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByText('Preset'))
    expect(onChange.mock.lastCall![0]).toEqual({
      from: range.from,
      to: range.from
    })
  })
})
