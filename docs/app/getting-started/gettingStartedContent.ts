/**
 * Content of the Quick Start page.
 * Text between backticks is shown as code.
 */

import { INSTALL_PACKAGE } from '../config/packageName'

export const gettingStartedContent = {
  title: 'Quick Start',
  intro: 'Add a date picker to your React app in two steps.',

  install: {
    title: '1. Install',
    text: 'You need React 18 or newer.',
    code: `npm install ${INSTALL_PACKAGE}`
  },

  firstPicker: {
    title: '2. Add the picker',
    text: 'Copy this component into your app. The `style.css` import adds the styles.',
    code: `import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return (
    <>
      <DtPicker initValue={date} onChange={setDate} />
      <pre>{JSON.stringify(date)}</pre>
    </>
  )
}`,
    resultTitle: 'Result',
    resultText:
      'Select a date to see the value you get. `month` starts at 1, so 1 is January.',
    calendarOnly:
      'To show the calendar without an input, use `DtCalendar` instead of `DtPicker`. Everything except the input props works the same.'
  },

  options: {
    title: 'Change what it does',
    items: [
      {
        code: 'type="range"',
        text: 'Select a range. Also `"multi"` for several dates and `"week"` for a week.'
      },
      {
        code: 'withTime showTimeInput',
        text: 'Select a time too, and show it in the input.'
      },
      {
        code: 'constraints={{ minDate: new Date() }}',
        text: 'Do not allow dates before today.'
      },
      { code: 'calendarSystem="jalali"', text: 'Use the Jalali calendar.' },
      {
        code: 'locale={de}',
        text: 'Show the texts in German. Import it first: `import { de } from "react-calendar-datetime-picker/locales"`.'
      },
      { code: 'dark', text: 'Use the dark theme.' }
    ]
  },

  languageAndCalendar: {
    title: 'Language and calendar',
    text: '`calendarSystem` sets which calendar is used. `locale` sets the language. You can combine them freely. Without `locale`, the Jalali calendar is in Persian and the Gregorian calendar in English. English and Persian are built in, other languages have their own import.'
  },

  nextSteps: [
    {
      href: '/understanding-date-values',
      text: 'Dates and onChange',
      description: '- what you get, and how to save it'
    },
    {
      href: '/common-tasks',
      text: 'Common tasks',
      description: '- forms, reset, Next.js and APIs'
    },
    {
      href: '/examples',
      text: 'Examples',
      description: '- every feature with a live preview'
    }
  ]
}
