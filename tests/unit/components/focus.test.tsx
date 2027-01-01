import { describe, it, expect, vi } from 'vitest'
import { act, render, fireEvent } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!
const wait = (ms = 30) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))
const press = (key: string) =>
  fireEvent.keyDown(document.activeElement!, { key })

describe.each([
  ['gregorian', { year: 2026, month: 12, day: 9 }],
  ['jalali', { year: 1405, month: 10, day: 9 }]
] as const)('%s', (calendarSystem, day) => {
  const cell = (d: number, month: number = day.month) =>
    query(`[id^="day-${day.year}-${month}-${d}-"]`)

  describe('focus', () => {
    it('DtCalendar leaves the focus where it is', async () => {
      render(
        <>
          <input autoFocus data-testid='name' />
          <DtCalendar calendarSystem={calendarSystem} initValue={day} />
        </>
      )
      await wait()
      expect(query('[data-testid=name]')).toHaveFocus()

      const next = query('.calendar-nav-prev')
      next.focus()
      fireEvent.click(next)
      await wait()
      expect(next).toHaveFocus()
    })

    it('DtCalendar follows the keyboard', async () => {
      render(<DtCalendar calendarSystem={calendarSystem} initValue={day} />)
      cell(9).focus()
      press('ArrowDown')
      await wait()
      expect(cell(16)).toHaveFocus()
      press('PageUp')
      await wait()
      expect(cell(16, day.month - 1)).toHaveFocus()
      fireEvent.keyDown(document.activeElement!, {
        // The Jalali calendar is read from right to left
        key: calendarSystem === 'jalali' ? 'ArrowLeft' : 'ArrowRight',
        ctrlKey: true
      })
      await wait()
      expect(cell(16)).toHaveFocus()
    })

    it('DtCalendar focuses the days after a month is picked', async () => {
      render(<DtCalendar calendarSystem={calendarSystem} initValue={day} />)
      fireEvent.click(query('.calendar-month-btn'))
      fireEvent.click(document.querySelectorAll('.calendar-month-item')[2])
      await wait()
      expect(document.activeElement?.id).toContain(`day-${day.year}-3-`)
    })

    it('DtPicker focuses the selected day when it opens', async () => {
      render(<DtPicker calendarSystem={calendarSystem} initValue={day} />)
      fireEvent.click(query('.calendar-picker-input'))
      expect(query('[role=dialog]').style.visibility).not.toBe('hidden')
      await wait()
      expect(cell(9)).toHaveFocus()
    })
  })

  it('DtPicker returns the focus without scrolling the page', async () => {
    render(<DtPicker calendarSystem={calendarSystem} initValue={day} />)
    const input = query('.calendar-picker-input')
    input.focus()
    fireEvent.click(input)
    await wait()
    const focus = vi.spyOn(input, 'focus')
    press('Escape')
    expect(input).toHaveFocus()
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
  })
})
