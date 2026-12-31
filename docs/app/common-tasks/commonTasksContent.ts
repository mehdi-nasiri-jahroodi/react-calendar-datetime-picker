/**
 * Content of the Common Tasks page.
 * Text between backticks is shown as code.
 */

interface Task {
  id: string
  title: string
  text: string
  code?: string
  language?: string
  after?: string
  link?: { href: string; text: string }
}

export const commonTasksContent = {
  title: 'Common Tasks',
  intro: 'Short answers to questions that come up in most projects.',

  tasks: [
    {
      id: 'reset',
      title: 'Set or reset the date from your code',
      text: 'Keep the date in state and pass it to `initValue`. When you change the state, the picker shows the new date. Set it to `null` to clear it.',
      code: `import { useState } from 'react'
import { DtPicker, getToday } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <>
      <DtPicker initValue={date} onChange={setDate} />
      <button onClick={() => setDate(getToday('gregorian'))}>Today</button>
      <button onClick={() => setDate(null)}>Reset</button>
    </>
  )
}`,
      after:
        'The picker also keeps the selected date itself. Without `initValue={date}` it still works, but you cannot reset it from your code. Changing `initValue` to another `Day` or to `null` does not call `onChange`. When the calendar has to convert the new value, such as a date string, `onChange` runs once with the converted value.'
    },
    {
      id: 'range',
      title: 'Use a range only when it is complete',
      text: 'With `type="range"`, `onChange` runs after each click. After the first click, `to` is `null`.',
      code: `import { useState } from 'react'
import { DtPicker, getDifferenceInDays } from 'react-calendar-datetime-picker'
import type { Range } from 'react-calendar-datetime-picker'

function App() {
  const [range, setRange] = useState<Range | null>(null)
  const nights = range?.to ? getDifferenceInDays(range.to, range.from) : null

  return (
    <>
      <DtPicker type="range" initValue={range} onChange={setRange} />
      {nights !== null && <p>{nights} nights</p>}
    </>
  )
}`
    },
    {
      id: 'max-dates',
      title: 'Limit the number of dates',
      text: 'With `type="multi"`, disable the other days when the user has selected enough dates. The selected days stay enabled, so the user can deselect one and select another.',
      code: `import { useState } from 'react'
import { DtCalendar, isSameDay } from 'react-calendar-datetime-picker'
import type { Multi } from 'react-calendar-datetime-picker'

const MAX_DATES = 3

function App() {
  const [dates, setDates] = useState<Multi>([])

  return (
    <DtCalendar
      type="multi"
      initValue={dates}
      onChange={(value) => setDates(value ?? [])}
      constraints={{
        isDateDisabled: (day) =>
          dates.length >= MAX_DATES &&
          !dates.some((date) => isSameDay(date, day))
      }}
    />
  )
}`,
      after:
        'Do not remove the extra dates in `onChange`. The calendar keeps the selected dates itself, so it would still show them.'
    },
    {
      id: 'api',
      title: 'Send the date to an API',
      text: 'Create the text from the `Day` object. `dayToString(date, "-")` gives you `2025-12-02`.',
      code: `import { DtPicker, dayToString } from 'react-calendar-datetime-picker'

function App() {
  return (
    <DtPicker
      onChange={(date) => {
        if (!date) return
        fetch('/api/booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date: dayToString(date, '-') })
        })
      }}
    />
  )
}`,
      after:
        'Do not use `jsDate.toISOString()` for this. It converts the date to UTC, and that can be the day before or after.'
    },
    {
      id: 'jalali-to-gregorian',
      title: 'Save a Jalali date as Gregorian',
      text: 'With the Jalali calendar, `onChange` gives you a Jalali `Day`. Convert it with `jalaliToGregorian`. `initValue` needs a Jalali `Day` again, so keep that one in state.',
      code: `import { useState } from 'react'
import {
  DtPicker,
  dayToString,
  jalaliToGregorian
} from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null) // Jalali

  return (
    <>
      <DtPicker calendarSystem="jalali" initValue={date} onChange={setDate} />
      {date && <p>Gregorian: {dayToString(jalaliToGregorian(date), '-')}</p>}
    </>
  )
}`
    },
    {
      id: 'form',
      title: 'Use it in a form',
      text: 'The input of the picker has no `name`, so a form does not send it. Add a hidden input with the value you need. `isRequired` stops the form when no date is selected.',
      code: `import { useState } from 'react'
import { DtPicker, dayToString } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <form action="/booking" method="post">
      <label htmlFor="booking-date">Date</label>
      <DtPicker
        inputId="booking-date"
        isRequired
        initValue={date}
        onChange={setDate}
      />
      <input
        type="hidden"
        name="date"
        value={date ? dayToString(date, '-') : ''}
      />
      <button type="submit">Book</button>
    </form>
  )
}`,
      link: {
        href: '/customization#custom-trigger-elements-reacthookformintegration',
        text: 'Example with React Hook Form'
      }
    },
    {
      id: 'nextjs',
      title: 'Use it with Next.js',
      text: 'In the App Router, add `"use client"` to the file where you use the picker. It is needed because you pass a function (`onChange`) and use state.',
      code: `'use client'

import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'

export default function BookingDate() {
  const [date, setDate] = useState<Day | null>(null)

  return <DtPicker initValue={date} onChange={setDate} />
}`
    },
    {
      id: 'no-styles',
      title: 'The calendar has no styles',
      text: 'The styles are in a separate file. Import it once in your app:',
      code: `import 'react-calendar-datetime-picker/style.css'`,
      after:
        'In version 1 this path was `react-calendar-datetime-picker/dist/style.css`.'
    }
  ] as Task[]
}
