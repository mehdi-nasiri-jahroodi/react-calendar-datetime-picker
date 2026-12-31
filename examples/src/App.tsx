import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  type CalendarError,
  type Day,
  type RangeDate
} from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

/** 1 to 5 are fixed, so the page shows "Expected". */
function Bug(props: {
  id: string
  title: string
  steps: string
  expected: string
  actual: string
  isOpen?: boolean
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
        <strong>{props.isOpen ? 'Actual' : 'Before the fix'}:</strong>{' '}
        {props.actual}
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

const MORNING = { hour: 8, minute: 15 }
const EVENING = { hour: 20, minute: 45 }

// --- Package ---

function WeekResult({ withTime }: { withTime: boolean }) {
  const [week, setWeek] = useState<RangeDate | null>(null)
  return (
    <div data-testid={withTime ? 'with-time' : 'without-time'}>
      <h3>{withTime ? 'withTime' : 'Without withTime'}</h3>
      <DtCalendar
        type='week'
        withTime={withTime}
        onChange={(_week, jsDate) => setWeek(jsDate)}
      />
      <Result>End: {week?.to?.toString() ?? 'click on a day'}</Result>
    </div>
  )
}

function ReversedRangeBug() {
  const [errors, setErrors] = useState<CalendarError[]>([])
  return (
    <>
      <DtPicker
        type='range'
        withTime
        showTimeInput
        initValue={{
          from: day(2026, 12, 5, { hour: 15, minute: 0 }),
          to: day(2026, 12, 5, { hour: 10, minute: 0 })
        }}
        onError={setErrors}
      />
      <Result>Errors: {errors.length}</Result>
    </>
  )
}

// --- Docs ---

const INVALID_LIMITS = { minDate: 'not-a-date', maxDate: 'not-a-date' }

function ErrorFieldBug() {
  const [errors, setErrors] = useState<CalendarError[]>([])
  return (
    <>
      <DtCalendar constraints={INVALID_LIMITS} onError={setErrors} />
      <Result>Fields: {errors.map((error) => error.field).join(', ')}</Result>
    </>
  )
}

// --- To decide ---

function PastTimeToday() {
  const [now] = useState(() => new Date())
  const [text, setText] = useState('')
  return (
    <>
      <DtCalendar
        withTime
        initValue={now}
        constraints={{ minDate: now }}
        onChange={(_day, _jsDate, formatted) => setText(formatted ?? '')}
      />
      <Result>
        minDate: {now.toString()}
        {'\n'}Selected: {text || 'change the time'}
      </Result>
    </>
  )
}

function App() {
  return (
    <main className='app-main'>
      <h1>Bugs in the package</h1>

      <Bug
        id='week-end'
        title='1. A week with a time leaves out its last day'
        steps='Click on a day in both calendars, and compare the end.'
        expected='Both weeks end at 23:59.'
        actual='With withTime, the week ends at 00:00, so its last day is not included.'
      >
        <div className='compare'>
          <WeekResult withTime={false} />
          <WeekResult withTime />
        </div>
      </Bug>

      <Bug
        id='reversed-range'
        title='2. A range can end before it starts'
        steps='Look at the input. initValue is from 15:00 to 10:00 on the same day.'
        expected='The input is empty, and onError runs, as with days in the wrong order.'
        actual='The range ends 5 hours before it starts, and onError does not run.'
      >
        <ReversedRangeBug />
      </Bug>

      <Bug
        id='rtl-times'
        title='3. The times are swapped from right to left'
        steps='Look at the times below the Persian calendar. It is read from right to left.'
        expected='The start (از, 08:15) is on the right, and the end (تا, 20:45) on the left.'
        actual='The end is on the right, so it is read first.'
      >
        <div className='compare'>
          {(['en', 'fa'] as const).map((locale) => (
            <div key={locale}>
              <h3>{locale}</h3>
              <DtCalendar
                type='range'
                withTime
                locale={locale}
                initValue={{
                  from: day(2026, 12, 5, MORNING),
                  to: day(2026, 12, 12, EVENING)
                }}
              />
            </div>
          ))}
        </div>
      </Bug>

      <Bug
        id='disabled-weekend'
        title='4. Disabled weekend days look active'
        steps='maxDate is 10 December. Compare Saturday 12 with Monday 14 December.'
        expected='Both have the gray text of a disabled day.'
        actual='Saturday is red, like a weekend day that can be selected.'
      >
        <DtCalendar
          showWeekend
          initValue={day(2026, 12, 9)}
          constraints={{ maxDate: day(2026, 12, 10) }}
        />
      </Bug>

      <h1>Bugs in the docs</h1>

      <Bug
        id='docs-error-field'
        title='5. The docs have the wrong names for error fields'
        steps='Look at the fields of the errors. Both limits are invalid.'
        expected='The docs have the same names: constraints.minDate and constraints.maxDate.'
        actual='"Error Handling" on the Examples page had minDate and maxDate.'
      >
        <ErrorFieldBug />
      </Bug>

      <h1>To decide</h1>

      <Bug
        id='missing-time'
        title='6. A day without a time'
        steps='Look at the input, and open the picker. initValue has no time. Then select another day.'
        expected='The input and the calendar show the same time, and it stays the same.'
        actual='The input has no time, and the calendar shows 00:00. Another day gets the current time.'
        isOpen
      >
        <DtPicker withTime showTimeInput initValue={day(2026, 12, 5)} />
      </Bug>

      <Bug
        id='min-time'
        title='7. Limits ignore the time'
        steps='minDate is now. Set the hour to 00.'
        expected='Not possible. The docs explain it now.'
        actual='A time before minDate can be selected.'
        isOpen
      >
        <PastTimeToday />
      </Bug>
    </main>
  )
}

export default App
