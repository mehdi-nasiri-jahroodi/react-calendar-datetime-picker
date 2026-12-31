import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar, DtPicker, isSameDay, type Multi } from '../../../src'

const selected = () =>
  [...document.querySelectorAll('.calendar-day-selected')].map((day) =>
    day.id.split('-').slice(1, 4).join('/')
  )

// The solution in the docs: Common Tasks, "Limit the number of dates"
describe.each([
  ['DtCalendar', 'gregorian', 2026, 12],
  ['DtCalendar', 'jalali', 1405, 1],
  ['DtPicker', 'gregorian', 2026, 12]
] as const)(
  'at most 3 dates in %s (%s)',
  (name, calendarSystem, year, month) => {
    it('disables the other days until one is deselected', () => {
      const Calendar = name === 'DtPicker' ? DtPicker : DtCalendar
      function App() {
        const [dates, setDates] = useState<Multi>([{ year, month, day: 1 }])
        return (
          <Calendar
            type='multi'
            calendarSystem={calendarSystem}
            initValue={dates}
            onChange={(value: Multi | null) => setDates(value ?? [])}
            constraints={{
              isDateDisabled: (day) =>
                dates.length >= 3 && !dates.some((date) => isSameDay(date, day))
            }}
          />
        )
      }
      render(<App />)
      if (name === 'DtPicker') fireEvent.click(screen.getByRole('textbox'))
      const click = (day: number) =>
        fireEvent.click(
          document.querySelector(`[id^="day-${year}-${month}-${day}-"]`)!
        )
      const days = (...list: number[]) =>
        list.map((day) => `${year}/${month}/${day}`)

      click(2)
      click(31)
      click(10)
      expect(selected()).toEqual(days(1, 2, 31))
      click(2)
      expect(selected()).toEqual(days(1, 31))
      click(10)
      click(11)
      expect(selected()).toEqual(days(1, 10, 31))
    })
  }
)
