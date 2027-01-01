/**
 * Content of the Dates and onChange page.
 * Text between backticks is shown as code.
 */

export const understandingDateValuesContent = {
  title: 'Dates and onChange',
  intro: '`onChange` gives you the selected date in three forms:',

  parameters: [
    {
      name: 'value',
      example: '{ year: 2025, month: 12, day: 2 }',
      use: 'Save it in state, and pass it back to `initValue`'
    },
    {
      name: 'jsDate',
      example: 'Date, 2 December 2025, 00:00 local time',
      use: 'Work with other date code. Always Gregorian'
    },
    {
      name: 'formattedString',
      example: '"2025/12/02"',
      use: 'Show it to the user'
    }
  ],

  monthWarning:
    'In a `Day` object, months start at 1: January is 1. In a JavaScript `Date` they start at 0: `new Date(2025, 0, 1)` is 1 January.',

  sections: [
    {
      id: 'single',
      title: 'Single date',
      code: `import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <DtPicker
      initValue={date}
      onChange={(value, jsDate, formattedString) => {
        setDate(value)
        console.log(value)           // { year: 2025, month: 12, day: 2 }
        console.log(jsDate)          // Date: 2 December 2025
        console.log(formattedString) // "2025/12/02"
      }}
    />
  )
}`,
      after:
        'With `withTime`, the `Day` object also has `hour` (0-23) and `minute` (0-59). They are 00:00 until the user selects a time. When the date is cleared, `value` is `null`.'
    },
    {
      id: 'range',
      title: 'Range and week',
      text: '`onChange` runs after each click. After the first click of a range, `to` is `null`. Wait until `to` has a value before you use the range. A week is always complete. Without `withTime`, `jsDate.to` is 23:59 on the last day, so the range includes the whole day. With `withTime`, a range or week starts at 00:00 and ends at 23:59 until the user changes the times. `onChange` also runs once when the calendar converts or completes `initValue`, at the start and when you change it: a date string, a timestamp, a JavaScript `Date` in the Jalali calendar, one day of a week, or a range without times when you use `withTime`.',
      code: `import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  return (
    <DtPicker
      type="range"
      onChange={(value, jsDate, formattedString) => {
        if (!value?.to) return // Only the start is selected

        console.log(value.from)      // { year: 2025, month: 12, day: 1 }
        console.log(value.to)        // { year: 2025, month: 12, day: 15 }
        console.log(jsDate?.from)    // Date: 1 December 2025, 00:00
        console.log(jsDate?.to)      // Date: 15 December 2025, 23:59
        console.log(formattedString) // "From 2025/12/01 To 2025/12/15"
      }}
    />
  )
}`
    },
    {
      id: 'multiple',
      title: 'Multiple dates',
      text: '`value` is a list of `Day` objects and `jsDate` is a list of JavaScript dates.',
      code: `import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  return (
    <DtPicker
      type="multi"
      onChange={(value, jsDate, formattedString) => {
        console.log(value)           // [{ year: 2025, month: 12, day: 1 }, ...]
        console.log(jsDate)          // [Date, ...]
        console.log(formattedString) // "2025/12/01,2025/12/05"
      }}
    />
  )
}`
    },
    {
      id: 'format',
      title: 'Change the text',
      text: '`dateFormat` changes `formattedString` and the text in the input. With `locale="fa"`, the numbers are Persian.',
      code: `import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  return (
    <DtPicker
      dateFormat="DD/MM/YYYY"
      onChange={(value, jsDate, formattedString) => {
        console.log(formattedString) // "02/12/2025"
      }}
    />
  )
}`,
      after:
        'For the time, use `HH:mm` (24 hours) or `hh:mm A` (12 hours), together with `withTime` and `showTimeInput`.'
    },
    {
      id: 'jalali',
      title: 'Jalali calendar',
      text: '`value` and `formattedString` are Jalali. `jsDate` is the same day in the Gregorian calendar. Jalali dates are tested against the official calendar rule for 1800 to 2100. Dates far outside these years can differ by a day.',
      code: `import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  return (
    <DtPicker
      calendarSystem="jalali"
      locale="en"
      onChange={(value, jsDate, formattedString) => {
        console.log(value)           // { year: 1402, month: 3, day: 11 }
        console.log(jsDate)          // Date: 1 June 2023
        console.log(formattedString) // "1402/03/11"
      }}
    />
  )
}`
    },
    {
      id: 'timezone',
      title: 'Dates with a timezone',
      text: 'In `initValue`, a date without a time is the same day everywhere. A date with a `Z` at the end is an exact moment in UTC. The calendar shows it in the timezone of the user, like `new Date()` does, and that can be another day.',
      code: `import { DtPicker } from 'react-calendar-datetime-picker'

function App() {
  return (
    <>
      {/* Only a day, such as a birthday: 25 December everywhere */}
      <DtPicker initValue="2024-12-25" onChange={() => {}} />

      {/* An exact moment, such as a meeting: 25 December, 00:00 in Berlin,
          and 24 December, 18:00 in New York */}
      <DtPicker
        initValue="2024-12-24T23:00:00.000Z"
        withTime
        showTimeInput
        onChange={() => {}}
      />
    </>
  )
}`,
      after:
        '`jsDate.toISOString()` gives you a date with a `Z`. Use it to save an exact moment. To save only a day, use `dayToString(value, "-")`.'
    }
  ] as Array<{
    id: string
    title: string
    text?: string
    code: string
    after?: string
  }>,

  nextSteps: [
    {
      href: '/common-tasks#api',
      text: 'Send the date to an API',
      description: '- without getting the wrong day'
    },
    {
      href: '/types',
      text: 'Types',
      description: '- everything initValue accepts'
    },
    {
      href: '/examples',
      text: 'Examples',
      description: '- every feature with a live preview'
    }
  ]
}
