import { useState } from 'react'
import { afterEach, beforeAll, describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '../../../src/components/DtCalendar'
import { DtPicker } from '../../../src/components/DtPicker'
import { normalizeInitValueWithErrors } from '../../../src/utils/normalize'
import { isValidDay } from '../../../src/utils/validation'
import type { CalendarUILocale } from '../../../src/types/calendar'
import type { InitValueInput } from '../../../src/types'
import { dayId } from './calendar-helpers'

const december = (day: number) => ({ year: 2026, month: 12, day })
const normalize = (
  value: unknown,
  dateFormat?: string,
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

beforeAll(() => {
  Element.prototype.scrollTo = () => {}
})
afterEach(() => {
  vi.useRealTimers()
})

describe('passing the text from onChange back as initValue', () => {
  it.each<[string, boolean, CalendarUILocale]>([
    ['DD/MM/YYYY', false, 'en'],
    ['DD/MM/YYYY HH:mm', false, 'en'],
    ['DD/MM/YYYY HH:mm', true, 'en'],
    ['DD/MM/YYYY hh:mm A', false, 'en'],
    ['Date: DD/MM/YYYY at hh:mm A', false, 'en'],
    ['Date: DD/MM/YYYY at hh:mm A', true, 'en'],
    ['Summer DD.MM.YYYY', false, 'en'],
    ['DD/MM/YYYY HH:mm', false, 'fa']
  ])(
    'keeps December 5 with %s, withTime %s, %s',
    (format, withTime, locale) => {
      const texts: (string | null | undefined)[] = []
      function App() {
        const [text, setText] = useState<string | null>(null)
        return (
          <DtCalendar
            initValue={text ?? december(20)}
            withTime={withTime}
            dateFormat={format}
            locale={locale}
            onChange={(_day, _date, value) => {
              texts.push(value)
              // Stop an endless loop, so it fails instead of hanging
              if (texts.length < 10) setText(value ?? null)
            }}
          />
        )
      }
      const { container } = render(<App />)
      fireEvent.click(container.querySelector('[id^="day-2026-12-5-"]')!)
      expect(dayId(container.querySelector('.calendar-day-selected'))).toBe(
        'day-2026-12-5'
      )
      expect(new Set(texts).size).toBe(1)
      expect(texts.length).toBeLessThan(4)
    }
  )
})

describe('strings with dateFormat', () => {
  it.each([
    ['05/12/2026 14:30', 14],
    ['05/12/2026 14:30:15', 14],
    ['05/12/2026 02:30 PM', 14]
  ])('reads %s with DD/MM/YYYY', (value, hour) => {
    expect(normalize(value, 'DD/MM/YYYY').value).toMatchObject({
      ...december(5),
      hour,
      minute: 30
    })
  })

  it.each(['05-12-2026', '5.12.26', '05/12', 'Date: 05/12/2026'])(
    'does not guess the order of %s',
    (value) => {
      for (const calendar of ['gregorian', 'jalali'] as const) {
        const result = normalize(value, 'DD/MM/YYYY', calendar)
        expect(result.value).toBeNull()
        expect(result.errors).toHaveLength(1)
      }
    }
  )

  it.each(['2026-12-05', '2026/12/05', 'December 5, 2026', 'Dec 5 2026 10:30'])(
    'still reads %s',
    (value) => {
      expect(normalize(value, 'DD/MM/YYYY').value).toMatchObject(december(5))
    }
  )

  it('keeps reading US dates without dateFormat', () => {
    expect(normalize('12/05/2026').value).toMatchObject(december(5))
  })
})

describe('impossible dates', () => {
  it.each([
    '2024/02/31',
    '2024-02-31',
    '2024-02-31T10:00:00Z',
    '2024/13/45',
    '02/31/2024',
    NaN,
    { year: 2024, month: 2, day: NaN },
    { year: NaN, month: 2, day: 1 },
    { year: 2024, month: 2, day: 1.5 }
  ])('reports %s', (value) => {
    const result = normalize(value)
    expect(result.value).toBeNull()
    expect(result.errors).toHaveLength(1)
  })

  it('reports them in the Jalali calendar and through onError', () => {
    expect(normalize('2024/02/31', undefined, 'jalali').errors).toHaveLength(1)
    const onError = vi.fn()
    render(<DtCalendar initValue='2024/13/45' onError={onError} />)
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it('rejects a time that is not a number', () => {
    expect(isValidDay({ ...december(1), hour: NaN }, 'gregorian')).toBe(false)
  })

  it('accepts February 29 in a leap year', () => {
    expect(normalize('2024/02/29').value).toMatchObject({ month: 2, day: 29 })
  })
})

describe('initValue created on every render', () => {
  const start = new Date(2026, 11, 15, 10, 0, 30)
  const setup = (
    getValue: () => InitValueInput,
    type: 'single' | 'range' = 'single',
    Component: typeof DtCalendar | typeof DtPicker = DtCalendar
  ) => {
    vi.useFakeTimers()
    vi.setSystemTime(start)
    const onChange = vi.fn()
    const element = () => (
      <Component
        type={type as 'single'}
        withTime
        initValue={getValue()}
        onChange={onChange}
      />
    )
    const { container, rerender } = render(element())
    if (Component === DtPicker) fireEvent.click(screen.getByRole('textbox'))
    return {
      onChange,
      pick: (day: number) =>
        fireEvent.click(
          container.querySelector(`[id^="day-2026-12-${day}-"]`)!
        ),
      wait: (minutes: number) => {
        act(() => {
          vi.setSystemTime(Date.now() + minutes * 60_000)
        })
        rerender(element())
      },
      selected: () =>
        [...container.querySelectorAll('.calendar-day-selected')].map((el) =>
          Number(el.id.split('-')[3])
        ),
      minute: () =>
        container.querySelector<HTMLSelectElement>('.time-selector-minute')
          ?.value
    }
  }

  it.each([DtCalendar, DtPicker])('keeps the selected day', (Component) => {
    const app = setup(() => new Date(), 'single', Component)
    app.pick(20)
    app.onChange.mockClear()
    app.wait(1)
    app.wait(5)
    expect(app.selected()).toEqual([20])
    expect(app.onChange).not.toHaveBeenCalled()
  })

  it('keeps the selected range', () => {
    const app = setup(
      () => ({ from: new Date(), to: new Date(Date.now() + 86_400_000) }),
      'range'
    )
    app.pick(20)
    app.wait(1)
    app.pick(22)
    app.wait(1)
    expect(app.selected()).toEqual([20, 21, 22])
  })

  it('follows the clock while nothing is selected', () => {
    const app = setup(() => new Date())
    app.wait(3)
    expect(app.minute()).toBe('3')
  })

  it('accepts another date after a selection', () => {
    let value = new Date(start)
    const app = setup(() => value)
    app.pick(20)
    value = new Date(2026, 11, 9, 10, 0)
    app.wait(1)
    expect(app.selected()).toEqual([9])
  })
})

describe('focus in the month and year view', () => {
  it('moves to the current month and year', () => {
    const { container } = render(<DtCalendar initValue={december(9)} />)
    fireEvent.click(container.querySelector('.calendar-month-btn')!)
    expect(container.querySelector('.calendar-month-current')).toHaveFocus()
    fireEvent.click(container.querySelector('.calendar-year-btn')!)
    expect(container.querySelector('.calendar-year-current')).toHaveFocus()
    fireEvent.click(screen.getByRole('gridcell', { name: '2025' }))
    expect(container.querySelector('.calendar-month-current')).toHaveFocus()
  })

  it('returns to the picker when the focus was lost', () => {
    const { container } = render(<DtPicker initValue={december(9)} />)
    fireEvent.click(screen.getByRole('textbox'))
    ;(document.activeElement as HTMLElement).blur()
    fireEvent.keyDown(document.body, { key: 'Tab' })
    expect(container.querySelector('.calendar-nav-prev')).toHaveFocus()
  })
})
