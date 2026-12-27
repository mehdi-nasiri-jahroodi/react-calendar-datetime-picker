import { describe, it, expect } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtPicker } from '../../../src'

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const isOpen = () => !!document.querySelector('[role=dialog]')

describe.each([
  ['gregorian', { year: 2026, month: 12, day: 9 }],
  ['jalali', { year: 1405, month: 10, day: 9 }]
] as const)('%s', (calendarSystem, day) => {
  const cell = (d: number, month: number = day.month) =>
    query(`[id="day-${day.year}-${month}-${d}"]`)

  describe('closing DtPicker', () => {
    const open = (props: object) => {
      render(
        <DtPicker
          calendarSystem={calendarSystem}
          initValue={{ ...day, hour: 8, minute: 0 }}
          {...props}
        />
      )
      fireEvent.click(query('.calendar-picker-input'))
    }
    const changeHour = () =>
      fireEvent.change(query('.time-selector-hour'), {
        target: { value: '10' }
      })

    it.each([
      [{}, false],
      [{ withTime: true }, true],
      [{ withTime: true, autoClose: true }, false],
      [{ autoClose: false }, true]
    ])('with %o stays open after a day: %s', (props, expected) => {
      open(props)
      fireEvent.click(cell(15))
      expect(isOpen()).toBe(expected)
    })

    it('never closes after a time change', () => {
      open({ withTime: true, autoClose: true })
      changeHour()
      expect(isOpen()).toBe(true)
      fireEvent.click(cell(15))
      expect(isOpen()).toBe(false)
    })
  })
})
