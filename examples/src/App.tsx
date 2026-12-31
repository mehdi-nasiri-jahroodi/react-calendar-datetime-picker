import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  dayToString,
  parseAndValidateDate,
  type CalendarError,
  type CalendarUILocale,
  type Day,
  type InitValueInput
} from 'react-calendar-datetime-picker'
import { WheelTimePicker } from 'react-calendar-datetime-picker/addons'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

/** Bugs found after PR #64. 1 to 12 are fixed, so the page shows "Expected". */
function Bug(props: {
  id: string
  title: string
  steps: string
  expected: string
  actual: string
  children: ReactNode
}) {
  return (
    <section className='example-section' id={props.id} data-testid={props.id}>
      <h2>{props.title}</h2>
      <p className='description'>
        <strong>Steps:</strong> {props.steps}
        <br />
        <strong>Expected:</strong> {props.expected}
        <br />
        <strong>Before the fix:</strong> {props.actual}
      </p>
      {props.children}
    </section>
  )
}

function Result({ children }: { children: ReactNode }) {
  return (
    <div className='result-display' data-testid='log'>
      {children}
    </div>
  )
}

const day = (
  year: number,
  month: number,
  day: number,
  time?: { hour: number; minute: number }
): Day => ({ year, month, day, ...time })

const AFTERNOON = day(2026, 5, 9, { hour: 14, minute: 5 })

// --- Package ---

const TIME_FORMATS = [
  'DD/MM/YYYY, HH:mm',
  'DD/MM/YYYY - HH:mm',
  'YYYY-MM-DDTHH:mm',
  'DD/MM/YYYY (HH:mm)'
]

function WeekBug() {
  const [errors, setErrors] = useState<CalendarError[]>([])
  return (
    <>
      <DtCalendar
        type='week'
        initValue={{ from: day(2026, 5, 6), to: day(2026, 5, 20) }}
        onError={setErrors}
      />
      <Result>Errors: {errors.length}</Result>
    </>
  )
}

// --- Docs ---

/** "Input with Icon Trigger" from the Customization page, without its styles */
function TypedInput({ locale }: { locale?: CalendarUILocale }) {
  const [date, setDate] = useState<Day | null>(null)
  const [text, setText] = useState('')
  const result = text ? parseAndValidateDate(text, 'gregorian') : null
  return (
    <>
      <input
        aria-label='Date'
        placeholder='YYYY/MM/DD'
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          if (!event.target.value.trim()) {
            setDate(null)
            return
          }
          const parsed = parseAndValidateDate(event.target.value, 'gregorian')
          if (parsed.success && parsed.data) setDate(parsed.data)
        }}
      />{' '}
      <DtPicker
        locale={locale}
        initValue={date}
        onChange={(value, _jsDate, formatted) => {
          setDate(value)
          setText(formatted || '')
        }}
        triggerElement={<button type='button'>Open calendar</button>}
      />
      <Result>
        Text: {text || '(empty)'}
        {'\n'}Date: {date ? dayToString(date) : 'null'}
        {'\n'}Error: {result?.error?.message ?? 'none'}
      </Result>
    </>
  )
}

function StaleErrorBug() {
  const [value, setValue] = useState<InitValueInput>('invalid-date')
  const [errors, setErrors] = useState<CalendarError[]>([])
  return (
    <>
      <DtCalendar
        initValue={value}
        onChange={(day) => {
          setValue(day)
          setErrors([])
        }}
        onError={setErrors}
      />
      <Result>
        Value: {JSON.stringify(value)}
        {'\n'}Error: {errors.map((error) => error.message).join() || 'none'}
      </Result>
    </>
  )
}

function App() {
  return (
    <main className='app-main'>
      <h1>Bugs in the package</h1>

      <Bug
        id='time-separators'
        title='1. Separators stay when the time is hidden'
        steps='Look at the inputs. The time is hidden, because showTimeInput is off by default.'
        expected='Only the date, such as 09/05/2026.'
        actual='The text around the time stays: a comma, a dash, a T or empty brackets.'
      >
        <div className='compare'>
          {TIME_FORMATS.map((format) => (
            <div key={format}>
              <h3>{format}</h3>
              <DtPicker withTime dateFormat={format} initValue={AFTERNOON} />
            </div>
          ))}
        </div>
      </Bug>

      <Bug
        id='dark-months'
        title='2. The month titles are dark in the dark theme'
        steps='Open the picker and look at the names of the two months.'
        expected='Light text, as in DtCalendar.'
        actual='The text has the color of the page: dark on dark.'
      >
        <DtPicker dark numberOfMonths={2} />
      </Bug>

      <Bug
        id='label'
        title='3. A picker inside a label closes by itself'
        steps='Open a picker. Click on the name of a weekday, or on a time wheel.'
        expected='The calendar stays open, and the wheel turns.'
        actual='The calendar closes. The label sends the click to the input.'
      >
        <div className='compare'>
          <label>
            Dropdowns <DtPicker withTime initValue={AFTERNOON} />
          </label>
          <label>
            Wheels{' '}
            <DtPicker
              withTime
              timePicker={WheelTimePicker}
              initValue={AFTERNOON}
            />
          </label>
        </div>
      </Bug>

      <Bug
        id='clear-overlap'
        title='4. The clear button covers the text'
        steps='Look at the end of the text. The input is 200px wide.'
        expected='The text ends before the ×.'
        actual='The × is on top of PM.'
      >
        <div style={{ width: 200 }}>
          <DtPicker
            clearBtn
            withTime
            showTimeInput
            dateFormat='DD/MM/YYYY hh:mm A'
            initValue={AFTERNOON}
          />
        </div>
      </Bug>

      <Bug
        id='week-range'
        title='5. A week can have any length'
        steps='type is "week", and initValue is from 6 to 20 May. Look at the calendar.'
        expected='Nothing is selected, and onError runs. Fewer than 7 days become a full week.'
        actual='15 days are selected, and onError does not run.'
      >
        <WeekBug />
      </Bug>

      <Bug
        id='persian-digits'
        title='8. Persian digits are not read in the Gregorian calendar'
        steps='Look at the result of parseAndValidateDate("۲۰۲۶/۰۵/۰۹", "gregorian"). The input has the same text in initValue.'
        expected='Both read 9 May 2026.'
        actual='Only initValue does. The function returns an error.'
      >
        <DtPicker locale='fa' initValue='۲۰۲۶/۰۵/۰۹' />
        <Result>
          {JSON.stringify(parseAndValidateDate('۲۰۲۶/۰۵/۰۹', 'gregorian'))}
        </Result>
      </Bug>

      <h1>Bugs in the docs</h1>

      <Bug
        id='docs-clear'
        title='9. "Input with Icon Trigger" keeps a removed date'
        steps='Type 2026/05/09, then remove the text.'
        expected='The date is null.'
        actual='The date is still 2026/05/09.'
      >
        <TypedInput />
      </Bug>

      <Bug
        id='docs-persian'
        title='10. The same example shows an error in Persian'
        steps='Open the calendar and click on a day.'
        expected='No error.'
        actual='The selected date is reported as invalid, because of bug 8.'
      >
        <TypedInput locale='fa' />
      </Bug>

      <Bug
        id='docs-error'
        title='11. The error examples never remove the error'
        steps='Click on a day.'
        expected='The error disappears.'
        actual='It stays, because onError does not run without errors.'
      >
        <StaleErrorBug />
      </Bug>

      <Bug
        id='docs-utc'
        title='12. The limit in the docs is a day early in America'
        steps="Set the timezone of your computer or browser to Los Angeles and reload. The docs used maxDate: new Date('2024-12-31')."
        expected='31 December can be selected, as with new Date(2024, 11, 31).'
        actual='The last day is 30 December.'
      >
        <div className='compare'>
          <div data-testid='utc'>
            <h3>new Date('2024-12-31')</h3>
            <DtCalendar constraints={{ maxDate: new Date('2024-12-31') }} />
          </div>
          <div data-testid='local'>
            <h3>new Date(2024, 11, 31)</h3>
            <DtCalendar constraints={{ maxDate: new Date(2024, 11, 31) }} />
          </div>
        </div>
      </Bug>

      <h1>To decide</h1>

      <Bug
        id='range-disabled'
        title='13. A range can contain disabled days'
        steps='10 May is disabled, and the range is from 5 to 15 May. Look at 10 May, then select 8 to 12 May.'
        expected='Not possible, or explained in the docs. The disabled day looks different.'
        actual='It is possible, and 10 May looks like every other selected day.'
      >
        <DtCalendar
          type='range'
          initValue={{ from: day(2026, 5, 5), to: day(2026, 5, 15) }}
          constraints={{ disabledDates: [day(2026, 5, 10)] }}
        />
      </Bug>
    </main>
  )
}

export default App
