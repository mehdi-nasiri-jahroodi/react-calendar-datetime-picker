import { useState, type ComponentProps } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day, Range } from '@/types'
import { dayId } from './calendar-helpers'

type Props = Partial<ComponentProps<typeof DtCalendar>>

// Azar 1405 has 30 days. 24 Azar 1405 is December 15, 2026.
const azar = (day: number, hour?: number, minute?: number): Day =>
  hour === undefined
    ? { year: 1405, month: 9, day }
    : { year: 1405, month: 9, day, hour, minute }

const click = (...days: number[]) =>
  days.forEach((day) =>
    fireEvent.click(document.querySelector(`[id^="day-1405-9-${day}-"]`)!)
  )

const selectedDays = () =>
  [...document.querySelectorAll('[role=gridcell][aria-selected=true]')].map(
    (cell) => dayId(cell)?.replace('day-', '')
  )

const setup = (props: unknown) => {
  const onChange = vi.fn()
  render(
    <DtCalendar
      {...(props as ComponentProps<typeof DtCalendar>)}
      calendarSystem='jalali'
      onChange={onChange}
    />
  )
  return onChange
}

describe.each(['America/Los_Angeles', 'UTC', 'Europe/Berlin', 'Asia/Tehran'])(
  'Jalali calendar in %s',
  (timeZone) => {
    const setTimeZone = () => vi.stubEnv('TZ', timeZone)

    afterEach(() => {
      vi.unstubAllEnvs()
    })

    describe('Date passed to onChange', () => {
      it('is the picked day for a single date', () => {
        setTimeZone()
        const onChange = setup({ initValue: azar(10) })
        click(24)
        expect(onChange).toHaveBeenLastCalledWith(
          azar(24),
          new Date(2026, 11, 15),
          '۱۴۰۵/۰۹/۲۴'
        )
      })

      it('is the picked days for a range', () => {
        setTimeZone()
        const onChange = setup({
          type: 'range',
          initValue: { from: azar(20), to: azar(24) }
        })
        click(10, 12)
        expect(onChange.mock.lastCall![1]).toEqual({
          from: new Date(2026, 11, 1),
          to: new Date(2026, 11, 3, 23, 59)
        })
      })

      it('is the picked days for multiple dates', () => {
        setTimeZone()
        const onChange = setup({ type: 'multi', initValue: [azar(10)] })
        click(24)
        expect(onChange.mock.lastCall![1]).toEqual([
          new Date(2026, 11, 1),
          new Date(2026, 11, 15)
        ])
      })

      it('is the first and last day for a week', () => {
        setTimeZone()
        const onChange = setup({
          type: 'week',
          initValue: { from: azar(7), to: azar(13) }
        })
        click(24)
        // Saturday to Friday
        expect(onChange.mock.lastCall![1]).toEqual({
          from: new Date(2026, 11, 12),
          to: new Date(2026, 11, 18, 23, 59)
        })
      })
    })

    it('keeps the time when another day is picked', () => {
      setTimeZone()
      const onChange = setup({ withTime: true, initValue: azar(10, 14, 30) })
      click(24)
      expect(onChange.mock.lastCall!.slice(0, 2)).toEqual([
        azar(24, 14, 30),
        new Date(2026, 11, 15, 14, 30)
      ])
    })

    it.each([DtCalendar, DtPicker])(
      'completes a range passed back from onChange',
      (Component) => {
        setTimeZone()
        const onChange = vi.fn()
        const App = () => {
          const [value, setValue] = useState<Range | null>({
            from: azar(20, 9, 15),
            to: azar(24, 14, 30)
          })
          const props = {
            type: 'range',
            withTime: true,
            initValue: value,
            onChange: (next: Range | null) => {
              onChange(next)
              setValue(next)
            }
          } as Props
          return (
            <Component
              {...(props as ComponentProps<typeof DtCalendar>)}
              calendarSystem='jalali'
            />
          )
        }
        const { container } = render(<App />)
        const input = container.querySelector('input')
        if (input) fireEvent.click(input)
        click(10, 12)
        expect(onChange.mock.calls).toEqual([
          [{ from: azar(10, 9, 15), to: null }],
          [{ from: azar(10, 9, 15), to: azar(12, 14, 30) }]
        ])
      }
    )

    describe('initValue formats', () => {
      const from = () => new Date(2026, 11, 15)
      const to = () => new Date(2026, 11, 17)

      it.each([
        ['single Date', () => ({ initValue: from() }), [24]],
        ['single text', () => ({ initValue: '2026-12-15' }), [24]],
        [
          'range of Dates',
          () => ({ type: 'range', initValue: { from: from(), to: to() } }),
          [24, 25, 26]
        ],
        [
          'range of text',
          () => ({
            type: 'range',
            initValue: { from: '2026-12-15', to: '2026-12-17' }
          }),
          [24, 25, 26]
        ],
        [
          'list of Dates and text',
          () => ({ type: 'multi', initValue: [from(), '2026-12-17'] }),
          [24, 26]
        ],
        [
          'week of Dates',
          () => ({
            type: 'week',
            initValue: {
              from: new Date(2026, 11, 12),
              to: new Date(2026, 11, 18)
            }
          }),
          [21, 22, 23, 24, 25, 26, 27]
        ]
      ])('selects the right days for %s', (_name, getProps, days) => {
        setTimeZone()
        setup(getProps())
        expect(selectedDays()).toEqual(days.map((day) => `1405-9-${day}`))
      })
    })

    it('applies text constraints to the right days', () => {
      setTimeZone()
      setup({
        initValue: azar(24),
        constraints: {
          minDate: '2026-12-10',
          maxDate: '2026-12-20',
          disabledDates: ['2026-12-17']
        }
      })
      const enabled = [
        ...document.querySelectorAll<HTMLButtonElement>('[role=gridcell]')
      ]
        .filter((cell) => cell.id && !cell.disabled)
        .map((cell) => dayId(cell)?.replace('day-1405-9-', ''))
      expect(enabled).toEqual(
        [19, 20, 21, 22, 23, 24, 25, 27, 28, 29].map(String)
      )
    })
  }
)
