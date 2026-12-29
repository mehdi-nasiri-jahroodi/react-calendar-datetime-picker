import type { ReactNode } from 'react'
import * as library from 'react-calendar-datetime-picker'
import { DtCalendar, DtPicker, type Day } from 'react-calendar-datetime-picker'
import { de, fr } from 'react-calendar-datetime-picker/locales'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

function Example(props: { title: string; steps: string; children: ReactNode }) {
  return (
    <section className='example-section'>
      <h2>{props.title}</h2>
      <p className='description'>{props.steps}</p>
      {props.children}
    </section>
  )
}

const day = (year: number, month: number, day: number): Day => ({
  year,
  month,
  day
})

const jalaliDates: [Day, string][] = [
  [day(1304, 12, 30), 'Last day of a leap year'],
  [day(1305, 1, 1), 'First day after a leap year'],
  [
    day(1308, 12, 29),
    'Last day, 4 years after a leap year but not a leap year'
  ],
  [day(1309, 12, 30), 'Leap year after 5 years instead of 4'],
  [day(1317, 8, 19), 'Random day'],
  [day(1329, 3, 7), 'Random day'],
  [day(1333, 6, 31), 'Last month with 31 days'],
  [day(1333, 7, 1), 'First month with 30 days'],
  [day(1338, 12, 10), 'Near 29 February'],
  [
    day(1341, 12, 29),
    'Last day, 4 years after a leap year but not a leap year'
  ],
  [day(1342, 12, 30), 'Leap year after 5 years instead of 4'],
  [day(1346, 11, 30), 'Last day of Bahman'],
  [day(1347, 5, 23), 'Random day'],
  [day(1350, 10, 11), 'Near the Gregorian New Year'],
  [day(1420, 12, 30), 'Last day of a future leap year'],
  [day(1421, 1, 1), 'First day after a future leap year'],
  [day(1424, 12, 30), 'Last day of a future leap year'],
  [day(1431, 7, 30), 'Random future day'],
  [day(1433, 2, 17), 'Random future day'],
  [day(1435, 12, 29), 'Last day the calendar can show in 2026']
]

const missingJalaliDates = [
  day(1308, 12, 30),
  day(1341, 12, 30),
  day(1423, 12, 30),
  day(1435, 12, 30)
]

function JalaliDates() {
  return (
    <>
      <table className='check-table'>
        <thead>
          <tr>
            <th>Same?</th>
            <th>Jalali</th>
            <th>Weekday</th>
            <th>Gregorian</th>
            <th>Why this date</th>
          </tr>
        </thead>
        <tbody>
          {jalaliDates.map(([jalali, reason]) => {
            const { year, month, day } = library.jalaliToGregorian(jalali)
            const text = library.dayToString(jalali)
            return (
              <tr key={text}>
                <td>
                  <input type='checkbox' aria-label={`${text} is the same`} />
                </td>
                <td>{text}</td>
                <td>
                  {new Date(year, month - 1, day).toLocaleDateString('en', {
                    weekday: 'long'
                  })}
                </td>
                <td>{library.dayToString({ year, month, day }, '-')}</td>
                <td>{reason}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className='description'>
        These days must not exist, because Esfand has 29 days in these years:{' '}
        {missingJalaliDates
          .map(
            (jalali) =>
              `${library.dayToString(jalali)} (${library.isValidDay(jalali, 'jalali') ? 'WRONG, it is valid' : 'not valid'})`
          )
          .join(', ')}
      </p>
    </>
  )
}

type HelperName = Exclude<keyof typeof library, 'DtCalendar' | 'DtPicker'>

const toCode = (value: unknown): string => {
  if (value instanceof Date) {
    return `new Date(${value.getFullYear()}, ${value.getMonth()}, ${value.getDate()})`
  }
  if (typeof value === 'string') return `'${value}'`
  if (Array.isArray(value)) return `[${value.map(toCode).join(', ')}]`
  if (typeof value === 'object' && value !== null) {
    const fields = Object.entries(value)
      .filter(([, field]) => field !== undefined)
      .map(([name, field]) => `${name}: ${toCode(field)}`)
    return `{ ${fields.join(', ')} }`
  }
  return String(value)
}

/** Calls a helper, and gives the call and its result as text */
const call = <Name extends HelperName>(
  name: Name,
  ...args: Parameters<(typeof library)[Name]>
) => {
  const helper = library[name] as (...args: unknown[]) => unknown
  let result: string
  try {
    result = toCode(helper(...args))
  } catch (error) {
    result = `throws ${error}`
  }
  return { code: `${name}(${args.map(toCode).join(', ')})`, result }
}

const jalaliDay = day(1404, 12, 29)
const gregorianDay = day(2028, 2, 29)

const helpers = {
  'Convert between calendars': [
    call('gregorianToJalali', gregorianDay),
    call('gregorianToJalali', { ...gregorianDay, hour: 14, minute: 30 }),
    call('gregorianToJalali', day(2027, 2, 29)),
    call('jalaliToGregorian', jalaliDay),
    call('getToday', 'gregorian'),
    call('getToday', 'jalali')
  ],
  'Read and write text': [
    call('dayToString', jalaliDay),
    call('dayToString', jalaliDay, '-'),
    call('toPersianNumeral', '1404/12/29'),
    call('formatDateForInput', jalaliDay, 'persian', 'single'),
    call(
      'formatDateForInput',
      { ...gregorianDay, hour: 14, minute: 30 },
      'latin',
      'single',
      true,
      'from',
      'to',
      'DD/MM/YYYY hh:mm A'
    ),
    call(
      'formatDateForInput',
      { from: gregorianDay, to: day(2028, 3, 5) },
      'latin',
      'range'
    ),
    call('parseDateString', '1404/12/29', 'jalali'),
    call('parseDateString', '29.02.2028', 'gregorian', 'DD.MM.YYYY'),
    call('parseDateString', 'hello', 'gregorian'),
    call('parseAndValidateDate', '1404/12/29', 'jalali'),
    call('parseAndValidateDate', '1404/12/30', 'jalali'),
    call('normalizeInitValue', new Date(2028, 1, 29), 'jalali', 'single'),
    call(
      'normalizeInitValue',
      { from: '2028-02-29', to: '2028-03-05' },
      'gregorian',
      'range'
    )
  ],
  'Check a date': [
    call('isValidDay', jalaliDay, 'jalali'),
    call('isValidDay', day(1404, 12, 30), 'jalali'),
    call('validateDay', gregorianDay, 'gregorian'),
    call('validateDay', day(2027, 2, 29), 'gregorian'),
    call('isLeapYear', 1408, 'jalali'),
    call('isLeapYear', 2100),
    call(
      'isDateInRange',
      gregorianDay,
      day(2028, 2, 1),
      day(2028, 2, 28),
      'gregorian'
    ),
    call('isDateSelectable', gregorianDay, { disabledDates: [gregorianDay] })
  ],
  'Compare dates': [
    call('isBefore', gregorianDay, day(2028, 3, 1)),
    call('isAfter', gregorianDay, day(2028, 3, 1)),
    call('isBetween', gregorianDay, day(2028, 2, 1), day(2028, 3, 1)),
    call('isSameDay', gregorianDay, day(2028, 2, 29)),
    call('isSameMonth', gregorianDay, day(2028, 2, 1)),
    call('isSameYear', gregorianDay, day(2027, 2, 1)),
    call('getDifferenceInDays', day(1405, 1, 1), day(1404, 1, 1), 'jalali'),
    call('getDifferenceInMonths', day(2028, 3, 1), gregorianDay),
    call('getDifferenceInYears', day(2029, 2, 28), gregorianDay)
  ],
  'Add and subtract': [
    call('addDays', jalaliDay, 1, 'jalali'),
    call('subtractDays', day(2028, 3, 1), 1),
    call('addMonths', day(1404, 6, 31), 1, 'jalali'),
    call('subtractMonths', day(2028, 3, 31), 1),
    call('addYears', day(1408, 12, 30), 1, 'jalali'),
    call('subtractYears', gregorianDay, 1)
  ],
  'Start, end and all days': [
    call('startOfDay', gregorianDay),
    call('endOfDay', gregorianDay),
    call('startOfMonth', gregorianDay),
    call('endOfMonth', day(1404, 12, 5), 'jalali'),
    call('startOfYear', gregorianDay),
    call('endOfYear', day(1408, 5, 5), 'jalali'),
    call('getStartOfWeek', jalaliDay, 6, 'jalali'),
    call('getEndOfWeek', jalaliDay, 6, 'jalali'),
    call('getStartOfWeek', gregorianDay, 1),
    call('getDaysInRange', { from: jalaliDay, to: day(1405, 1, 2) }, 'jalali')
  ]
}

function Helpers() {
  return Object.entries(helpers).map(([title, calls]) => (
    <section key={title}>
      <h3>{title}</h3>
      <table className='check-table'>
        <thead>
          <tr>
            <th>We give</th>
            <th>We receive</th>
          </tr>
        </thead>
        <tbody>
          {calls.map(({ code, result }) => (
            <tr key={code}>
              <td>
                <code>{code}</code>
              </td>
              <td>
                <code>{result}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  ))
}

const week = { from: day(2026, 4, 5), to: day(2026, 4, 11) }

const weekPickers = [
  { language: 'English', locale: 'en', expected: 'Week' },
  { language: 'Persian', locale: 'fa', expected: 'هفته' },
  { language: 'German', locale: de, expected: 'Woche' },
  { language: 'French', locale: fr, expected: 'Semaine' }
] as const

function WeekText() {
  return (
    <table className='check-table'>
      <thead>
        <tr>
          <th>Language</th>
          <th>The input should start with</th>
          <th>What it shows</th>
        </tr>
      </thead>
      <tbody>
        {weekPickers.map(({ language, locale, expected }) => (
          <tr key={language}>
            <td>{language}</td>
            <td>{expected}</td>
            <td>
              <DtPicker
                type='week'
                locale={locale}
                initValue={week}
                onChange={() => {}}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SkippedDay() {
  return (
    <>
      <p>
        Your browser uses the timezone{' '}
        <strong>{Intl.DateTimeFormat().resolvedOptions().timeZone}</strong>.
      </p>
      <DtCalendar initValue={day(2011, 12, 31)} onChange={() => {}} />
    </>
  )
}

function App() {
  return (
    <main className='app-main'>
      <Example
        title='1. Jalali dates to check by hand'
        steps='Open each date in this calendar and in another Jalali calendar. The weekday and the small Gregorian day must be the same in both. Hold the mouse over a day to see its full Gregorian date.'
      >
        <DtCalendar calendarSystem='jalali' locale='fa' showGregorianDays />
        <JalaliDates />
      </Example>

      <Example
        title='2. Helper functions'
        steps='What each helper function gets and returns. The results are calculated on this page. Some examples use a day that does not exist on purpose, such as 29 February 2027, to show the error.'
      >
        <Helpers />
      </Example>

      <Example
        title='3. The word "Week" in the input'
        steps='Every input has a selected week. The word at the start must be in the language of the calendar.'
      >
        <WeekText />
      </Example>

      <Example
        title='4. Arrow keys on a day that a timezone skipped'
        steps='Samoa skipped 30 December 2011. In the Sensors tab of Chrome DevTools, choose Other as the location and type Pacific/Apia in the field Timezone ID. Reload the page: the timezone below must be Pacific/Apia. Click on 31 December and press the left arrow key. The focus must move to 30 December.'
      >
        <SkippedDay />
      </Example>
    </main>
  )
}

export default App
