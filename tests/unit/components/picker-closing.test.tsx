import { describe, it, expect } from 'vitest'
import { act, render, fireEvent, screen } from '@testing-library/react'
import { DtPicker } from '../../../src'

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const isOpen = () => !!document.querySelector('[role=dialog]')

describe.each([
  ['gregorian', { year: 2026, month: 12, day: 9 }],
  ['jalali', { year: 1405, month: 10, day: 9 }]
] as const)('%s', (calendarSystem, day) => {
  const cell = (d: number, month: number = day.month) =>
    query(`[id^="day-${day.year}-${month}-${d}-"]`)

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

describe('the open calendar', () => {
  // Clicks outside only count 150ms after opening
  const wait = () =>
    act(() => new Promise<void>((resolve) => setTimeout(resolve, 200)))
  const open = async (props: object = {}) => {
    render(
      <>
        <p>Outside</p>
        <DtPicker
          todayBtn
          initValue={{ year: 2026, month: 12, day: 9 }}
          {...props}
        />
      </>
    )
    fireEvent.click(query('.calendar-picker-input'))
    await wait()
  }

  it('closes with a click outside it', async () => {
    await open()
    fireEvent.mouseDown(screen.getByText('Outside'))
    expect(isOpen()).toBe(false)
  })

  it('stays open with a click inside it', async () => {
    await open()
    fireEvent.mouseDown(query('.calendar-header'))
    expect(isOpen()).toBe(true)
  })

  it('keeps the focus inside with Tab and Shift + Tab', async () => {
    await open()
    const first = screen.getByTitle('previous')
    const last = screen.getByRole('button', { name: 'Today' })
    last.focus()
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(first).toHaveFocus()
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(last).toHaveFocus()
  })
})
