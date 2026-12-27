import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtCalendar, getToday, subtractDays } from '../../../src'

const query = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!

describe.each(['gregorian', 'jalali'] as const)('%s', (calendarSystem) => {
  it.each(['Enter', ' '])('key "%s" ignores disabled days', (key) => {
    const onChange = vi.fn()
    const { rerender } = render(
      <DtCalendar
        calendarSystem={calendarSystem}
        constraints={{ isDateDisabled: () => true }}
        onChange={onChange}
      />
    )
    const grid = query('[role=grid]')
    fireEvent.keyDown(grid, { key })
    expect(onChange).not.toHaveBeenCalled()

    rerender(<DtCalendar calendarSystem={calendarSystem} onChange={onChange} />)
    fireEvent.keyDown(grid, { key })
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  describe('preset ranges', () => {
    const today = getToday(calendarSystem)
    const setup = (constraints: object) => {
      const onChange = vi.fn()
      render(
        <DtCalendar
          calendarSystem={calendarSystem}
          locale='en'
          type='range'
          constraints={constraints}
          presetRanges={{
            last7days: true,
            thisMonth: true,
            custom: [{ label: 'Custom', range: { from: today, to: today } }]
          }}
          onChange={onChange}
        />
      )
      const [last7days, thisMonth, custom] = Array.from(
        document.querySelectorAll<HTMLButtonElement>('.calendar-preset-btn')
      )
      return { onChange, last7days, thisMonth, custom }
    }

    it('disables presets with days that are not allowed', () => {
      const { onChange, last7days, custom } = setup({ minDate: today })
      expect(last7days).toBeDisabled()
      expect(custom).toBeEnabled()
      fireEvent.click(last7days)
      expect(onChange).not.toHaveBeenCalled()
    })

    it('ends this month at maxDate', () => {
      const { onChange, last7days, thisMonth } = setup({ maxDate: today })
      expect(last7days).toBeEnabled()
      fireEvent.click(thisMonth)
      expect(onChange.mock.lastCall![0]).toMatchObject({
        from: { year: today.year, month: today.month, day: 1 },
        to: {
          year: today.year,
          month: today.month,
          day: today.day
        }
      })
      expect(thisMonth).toHaveClass('calendar-preset-btn-active')
    })

    it('disables this month when maxDate is before it', () => {
      const before = subtractDays({ ...today, day: 1 }, 1, calendarSystem)
      expect(setup({ maxDate: before }).thisMonth).toBeDisabled()
    })
  })
})
