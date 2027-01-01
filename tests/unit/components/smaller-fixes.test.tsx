import { useState, type ComponentType } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'
import { ko } from '../../../src/locales'
import type { Day } from '../../../src/types'

const may = (day: number, hour?: number): Day => ({
  year: 2026,
  month: 5,
  day,
  ...(hour !== undefined && { hour, minute: 20 })
})
const selected = () =>
  [...document.querySelectorAll('.calendar-day-selected')].map((element) =>
    element.getAttribute('aria-label')
  )
const press = async (key: string) => {
  fireEvent.keyDown(document.activeElement!, { key })
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
}

describe('Home and End', () => {
  it('go to the first and last day that can be selected', async () => {
    render(
      <DtCalendar
        initValue={may(20)}
        constraints={{ minDate: may(10), maxDate: may(25) }}
      />
    )
    screen.getByLabelText('20 May 2026').focus()
    await press('Home')
    expect(document.activeElement).toBe(screen.getByLabelText('10 May 2026'))
    await press('End')
    expect(document.activeElement).toBe(screen.getByLabelText('25 May 2026'))
  })
})

describe('a range that ends before it starts', () => {
  it.each(['range', 'week'] as const)(
    'is reported for type %s, and the calendar keeps working',
    (type) => {
      const onError = vi.fn()
      const onChange = vi.fn()
      const initValue = { from: may(20), to: may(10) }
      render(
        <DtCalendar
          type={type}
          initValue={initValue}
          onError={onError}
          onChange={onChange}
        />
      )
      expect(onError).toHaveBeenCalledTimes(1)
      expect(onError).toHaveBeenCalledWith([
        {
          type: 'validation',
          field: 'initValue',
          value: initValue,
          message: 'Invalid range: from (2026/05/20) is after to (2026/05/10)'
        }
      ])
      expect(selected()).toEqual([])

      fireEvent.click(document.querySelectorAll('.calendar-day')[10])
      expect(onChange).toHaveBeenCalledTimes(1)
    }
  )

  it('accepts a range of one day', () => {
    const onError = vi.fn()
    render(
      <DtCalendar
        type='range'
        initValue={{ from: may(10), to: may(10) }}
        onError={onError}
      />
    )
    expect(onError).not.toHaveBeenCalled()
    expect(selected()).toEqual(['10 May 2026'])
  })
})

describe('AM and PM in the text', () => {
  const custom = { translations: { labels: { am: 'Morning', pm: 'Evening' } } }

  it.each([
    ['English', {}, '2026/05/05 03:20 PM'],
    ['Persian', { locale: 'fa' as const }, '۲۰۲۶/۰۵/۰۵ ۰۳:۲۰ ب.ظ'],
    ['Korean', { locale: ko }, '2026/05/05 03:20 오후'],
    ['your own text', { customization: custom }, '2026/05/05 03:20 Evening']
  ])('are in %s, and can be read again', (_name, props, expected) => {
    const onError = vi.fn()
    const texts: (string | null | undefined)[] = []

    // Stores the text, so it has to be read from initValue again
    function App() {
      const [value, setValue] = useState<Day | string | null>(may(5, 15))
      return (
        <DtPicker
          {...props}
          withTime
          showTimeInput
          dateFormat='YYYY/MM/DD hh:mm A'
          initValue={value}
          onError={onError}
          onChange={(_day, _date, text) => {
            texts.push(text)
            setValue(text ?? null)
          }}
        />
      )
    }
    render(<App />)
    const input = screen.getByRole<HTMLInputElement>('textbox')
    expect(input.value).toBe(expected)

    fireEvent.click(input)
    fireEvent.change(document.querySelector('.time-selector-minute')!, {
      target: { value: '45' }
    })
    const changed = expected.replace('20 ', '45 ').replace('۲۰ ', '۴۵ ')
    expect(texts[0]).toBe(changed)
    expect(input.value).toBe(changed)
    expect(onError).not.toHaveBeenCalled()
  })
})

describe('callbacks when the app stores the value in another format', () => {
  type JsValue = Date | { from: JsValue; to: JsValue } | JsValue[] | null
  type OnChange = (
    value: unknown,
    jsDate?: JsValue,
    text?: string | null
  ) => void
  type AnyComponent = ComponentType<Record<string, unknown>>

  const toIso = (value?: JsValue): unknown => {
    if (!value) return null
    if (value instanceof Date) return value.toISOString()
    if (Array.isArray(value)) return value.map(toIso)
    return { from: toIso(value.from), to: toIso(value.to) }
  }
  const stores: Record<string, (...args: Parameters<OnChange>) => unknown> = {
    day: (value) => value,
    date: (_value, jsDate) => jsDate,
    iso: (_value, jsDate) => toIso(jsDate),
    text: (_value, _jsDate, text) => text,
    firstOfMonth: (value) => {
      const { year, month } = value as Day
      return `${year}/${month}/1`
    }
  }
  const callbacks = ['onChange', 'onCalenderChange', 'onDateSelect', 'onError']

  const setup = (
    Component: unknown,
    store: string,
    props: Record<string, unknown> = {}
  ) => {
    const Calendar = Component as AnyComponent
    const calls: string[] = []
    function App() {
      const [value, setValue] = useState<unknown>(null)
      return (
        <>
          <Calendar
            clearBtn
            autoClose={false}
            {...Object.fromEntries(
              callbacks.map((name) => [name, () => calls.push(name)])
            )}
            {...props}
            initValue={value}
            onChange={(...args: Parameters<OnChange>) => {
              calls.push('onChange')
              setValue(stores[store](...args))
            }}
          />
          <button onClick={() => setValue('2026-05-05')}>Set a date</button>
          <button onClick={() => setValue(null)}>Remove the date</button>
        </>
      )
    }
    render(<App />)
    const input = screen.queryByRole('textbox')
    if (input) fireEvent.click(input)
    return {
      /** The callbacks that run for a click */
      click: (element: Element) => {
        calls.length = 0
        fireEvent.click(element)
        return [...calls].sort()
      },
      day: (index: number) =>
        document.querySelectorAll(
          '.calendar-day:not(.calendar-day-other-month)'
        )[index]
    }
  }

  const once = (Component: unknown) =>
    Component === DtCalendar
      ? ['onCalenderChange', 'onChange', 'onDateSelect']
      : ['onChange', 'onDateSelect']

  const variants: [string, Record<string, unknown>][] = [
    ['Gregorian', {}],
    ['DD/MM/YYYY', { dateFormat: 'DD/MM/YYYY' }],
    ['Jalali', { calendarSystem: 'jalali' }],
    ['time', { withTime: true }],
    [
      'Korean time',
      { withTime: true, locale: ko, dateFormat: 'YYYY/MM/DD hh:mm A' }
    ]
  ]
  const cases = [DtCalendar, DtPicker].flatMap((Component) =>
    ['single', 'range', 'week', 'multi'].flatMap((type) =>
      variants.flatMap(([name, props]) =>
        ['day', 'date', 'iso', 'text']
          // The text of more than one date can't be an initValue
          .filter((store) => store !== 'text' || type === 'single')
          .map(
            (store) =>
              [
                Component.displayName ?? '',
                type,
                name,
                store,
                Component,
                props
              ] as const
          )
      )
    )
  )

  it.each(cases)(
    '%s, %s, %s: each runs once when the app stores %s',
    (_component, type, _variant, store, Component, props) => {
      const { click, day } = setup(Component, store, { ...props, type })
      expect(click(day(8))).toEqual(once(Component))
      expect(click(day(18))).toEqual(once(Component))
      expect(click(day(4))).toEqual(once(Component))
      if (Component === DtPicker) {
        const clear = document.querySelector('.calendar-picker-clear')!
        expect(click(clear)).toEqual(['onChange'])
      }
    }
  )

  it('report a date in another format from the app once', () => {
    const { click, day } = setup(DtCalendar, 'text')
    click(day(8))
    const button = screen.getByText('Set a date')
    expect(click(button)).toEqual(['onChange'])
    expect(click(button)).toEqual([])
    expect(click(screen.getByText('Remove the date'))).toEqual([])
    expect(selected()).toEqual([])
    // It was removed, so the same date is new again
    expect(click(button)).toEqual(['onChange'])
    expect(selected()).toEqual(['5 May 2026'])
  })

  it('report the stored value when it is a different one', () => {
    const { click, day } = setup(DtCalendar, 'firstOfMonth')
    expect(click(day(8)).filter((name) => name === 'onChange')).toHaveLength(2)
    expect(selected()).toEqual([day(0).getAttribute('aria-label')])
  })

  it('report the lost time when dateFormat has no time', () => {
    const { click, day } = setup(DtCalendar, 'text', {
      withTime: true,
      dateFormat: 'YYYY/MM/DD'
    })
    click(day(8))
    fireEvent.change(document.querySelector('.time-selector-hour')!, {
      target: { value: '9' }
    })
    expect(click(day(9)).filter((name) => name === 'onChange')).toHaveLength(2)
  })
})

describe('the end of a range without withTime', () => {
  type JsRange = { from: Date; to: Date | null }
  const time = (date?: Date | null) =>
    date && [date.getHours(), date.getMinutes()]

  it.each([
    ['Yesterday'],
    ['Last 7 days'],
    ['Last 30 days'],
    ['This month'],
    ['Last month']
  ])('is 23:59 for %s', (name) => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        presetRanges={{
          yesterday: true,
          last7days: true,
          last30days: true,
          thisMonth: true,
          lastMonth: true
        }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByText(name))
    const range = onChange.mock.lastCall?.[1] as JsRange
    expect(time(range.from)).toEqual([0, 0])
    expect(time(range.to)).toEqual([23, 59])
  })

  // Stores the JavaScript dates, so 23:59 comes back as initValue
  it.each([
    ['range', DtCalendar, 'gregorian'],
    ['range', DtPicker, 'gregorian'],
    ['week', DtCalendar, 'gregorian'],
    ['week', DtPicker, 'gregorian'],
    ['range', DtCalendar, 'jalali'],
    ['week', DtPicker, 'jalali']
  ] as const)(
    'is 23:59 for a clicked %s in %o (%s), and can come back',
    (type, Component, calendarSystem) => {
      const calls: JsRange[] = []
      const onError = vi.fn()
      const isJalali = calendarSystem === 'jalali'
      const may2026 = isJalali
        ? { year: 1405, month: 2, day: 1 }
        : { year: 2026, month: 5, day: 1 }
      const props = {
        type,
        calendarSystem,
        locale: 'en',
        weekStart: 0,
        onError,
        constraints: {
          minDate: may2026,
          // The last day of the range is also the last allowed day
          maxDate: { ...may2026, day: type === 'week' ? 31 : 16 }
        }
      } as const
      function App() {
        const [value, setValue] = useState<JsRange | null>(null)
        return (
          <Component
            {...props}
            {...(Component === DtPicker && { autoClose: false })}
            initValue={value}
            onChange={(_value: unknown, dates?: unknown) => {
              calls.push(dates as JsRange)
              setValue(dates as JsRange)
            }}
          />
        )
      }
      render(<App />)
      const input = screen.queryByRole('textbox')
      if (input) fireEvent.click(input)
      const month = isJalali ? 'Ordibehesht 1405' : 'May 2026'
      const click = (day: number) =>
        fireEvent.click(screen.getByLabelText(`${day} ${month}`))

      click(12)
      if (type === 'range') click(16)
      const count = type === 'range' ? 2 : 1
      expect(calls).toHaveLength(count)
      expect(time(calls[count - 1].from)).toEqual([0, 0])
      expect(time(calls[count - 1].to)).toEqual([23, 59])
      expect(onError).not.toHaveBeenCalled()
      expect(
        document.querySelectorAll('.calendar-day-selected').length
      ).toBeGreaterThan(0)

      // The next selection starts clean
      click(14)
      expect(calls).toHaveLength(count + 1)
      expect(time(calls[count].from)).toEqual([0, 0])
      expect(time(calls[count].to)).toEqual(type === 'range' ? null : [23, 59])
    }
  )

  it('keeps the picked time with withTime', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        initValue={{ from: may(5, 8), to: may(10, 15) }}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByLabelText('6 May 2026'))
    fireEvent.click(screen.getByLabelText('9 May 2026'))
    const range = onChange.mock.lastCall?.[1] as JsRange
    expect(time(range.from)).toEqual([8, 20])
    expect(time(range.to)).toEqual([15, 20])
  })
})
