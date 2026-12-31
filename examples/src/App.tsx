import { Component, useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  addDays,
  getEndOfWeek,
  getStartOfWeek,
  getToday,
  type Day,
  type Range,
  type Week
} from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

function Bug(props: {
  id: string
  title: string
  steps: string
  expected: string
  actual: string
  isFixed?: boolean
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
        <strong>{props.isFixed ? 'Before the fix' : 'Actual'}:</strong>{' '}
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

class ErrorBoundary extends Component<
  { children: ReactNode },
  { message: string | null }
> {
  state = { message: null }

  static getDerivedStateFromError(error: Error) {
    return { message: error.message }
  }

  render() {
    return this.state.message === null ? (
      this.props.children
    ) : (
      <Result>The picker crashed: {this.state.message}</Result>
    )
  }
}

// --- 1. Ranges made with the date functions ---

const today = getToday('gregorian')
const nextWeek = addDays(today, 7)

const RANGES: { id: string; title: string; range: Range }[] = [
  {
    id: 'plain',
    title: 'Without a date function (correct)',
    range: {
      from: today,
      to: { year: nextWeek.year, month: nextWeek.month, day: nextWeek.day }
    }
  },
  {
    id: 'add-days',
    title: 'addDays(today, 7)',
    range: { from: today, to: nextWeek }
  },
  {
    id: 'end-of-week',
    title: 'getStartOfWeek(today, 1) and getEndOfWeek(today, 1)',
    range: { from: getStartOfWeek(today, 1), to: getEndOfWeek(today, 1) }
  }
]

const PRESETS = {
  custom: [{ label: 'Next 7 days', range: { from: today, to: nextWeek } }]
}

function RangesWithDateFunctions() {
  const [text, setText] = useState('nothing selected')
  return (
    <>
      {RANGES.map(({ id, title, range }) => (
        <div key={id} data-testid={id} style={{ marginBottom: 16 }}>
          <p>{title}</p>
          <DtPicker type='range' withTime showTimeInput initValue={range} />
        </div>
      ))}
      <p>The preset "Next 7 days" from the docs:</p>
      <DtCalendar
        type='range'
        withTime
        presetRanges={PRESETS}
        onChange={(_range, _jsDates, formatted) => setText(formatted ?? 'none')}
      />
      <Result>{text}</Result>
    </>
  )
}

// --- 2 and 3. Month list ---

const MAY: Day = { year: 2026, month: 5, day: 10 }
const DECEMBER: Day = { year: 2026, month: 12, day: 10 }

// The values of "Smaller Calendar" in the docs
const MONTH_LIST_STYLES = `
  .example-small {
    --calendar-cell-size: 35px;
    --calendar-month-view-font-size: 12px;
    --calendar-month-view-font-size-selected: 16px;
    --calendar-year-view-font-size: 12px;
    --calendar-year-view-font-size-selected: 16px;
  }
  .example-large-selected {
    --calendar-month-view-font-size-selected: 30px;
    --calendar-year-view-font-size-selected: 30px;
  }
`

function SmallMonthLists() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
      <DtCalendar calenderModalClass='example-small' initValue={DECEMBER} />
      <DtCalendar
        calenderModalClass='example-small'
        calendarSystem='jalali'
        locale='en'
      />
    </div>
  )
}

// --- 4. A day with only an hour ---

const ONLY_HOUR: Day = { year: 2026, month: 12, day: 1, hour: 14 }

// The types don't allow null, but JSON from an API can have it
const NULL_TIME = JSON.parse(
  '{ "year": 2026, "month": 12, "day": 1, "hour": null, "minute": null }'
) as Day

function OnlyHour() {
  const [value, setValue] = useState<Day | null>(null)
  return (
    <>
      <DtPicker
        withTime
        showTimeInput
        initValue={ONLY_HOUR}
        onChange={setValue}
      />
      <Result>
        initValue: {JSON.stringify(ONLY_HOUR)}
        <br />
        onChange: {value ? JSON.stringify(value) : 'did not run'}
      </Result>
    </>
  )
}

function NullTime() {
  const [isShown, setIsShown] = useState(false)
  if (!isShown) {
    return (
      <button type='button' onClick={() => setIsShown(true)}>
        Show the picker
      </button>
    )
  }
  return (
    <ErrorBoundary>
      <DtPicker withTime showTimeInput initValue={NULL_TIME} />
    </ErrorBoundary>
  )
}

// --- 5. Multiple dates with withTime ---

const FIRST_DATES = [new Date(2026, 11, 5)]

function MultiWithTime() {
  const [text, setText] = useState('nothing selected')
  return (
    <>
      <DtPicker
        type='multi'
        withTime
        showTimeInput
        initValue={FIRST_DATES}
        onChange={(_dates, _jsDates, formatted) => setText(formatted ?? 'none')}
      />
      <Result>{text}</Result>
    </>
  )
}

// --- 6. The Week type ---

function WeekState() {
  const [week, setWeek] = useState<Week | null>(null)
  return (
    <>
      <DtPicker type='week' initValue={week} onChange={setWeek} />
      <Result>{week ? JSON.stringify(week) : 'nothing selected'}</Result>
    </>
  )
}

function WeekWithTime() {
  const [value, setValue] = useState<Week | null>(null)
  const [text, setText] = useState('nothing selected')
  return (
    <>
      <DtPicker
        type='week'
        withTime
        showTimeInput
        initValue={value}
        onChange={(week, _jsDates, formatted) => {
          setValue(week)
          setText(formatted ?? 'nothing selected')
        }}
      />
      <Result>
        {text}
        <br />
        {JSON.stringify(value)}
      </Result>
    </>
  )
}

function App() {
  return (
    <main className='app-main'>
      <style>{MONTH_LIST_STYLES}</style>
      <h1>Bugs found in the second review of PR 64</h1>

      <Bug
        id='date-functions'
        isFixed
        title='1. Ranges made with addDays or getEndOfWeek lose their last day'
        steps='Compare the end times in the inputs. Then click on "Next 7 days".'
        expected='Every range ends at 23:59.'
        actual='Only the first range does. The others end at 00:00, because the date functions add 00:00 to a day without a time.'
      >
        <RangesWithDateFunctions />
      </Bug>

      <Bug
        id='month-overlap'
        isFixed
        title='2. Month names overlap in a small calendar'
        steps='Click on the name of the month in both calendars.'
        expected='There is space between the names of the months.'
        actual='"11. November" and "12. December" overlap, and "1. Farvardin" touches "2. Ordibehesht".'
      >
        <SmallMonthLists />
      </Bug>

      <Bug
        id='month-font-size'
        isFixed
        title='3. --calendar-month-view-font-size-selected does nothing'
        steps='Click on the name of the month, and then on the year. Both variables for the selected size are 30px.'
        expected='The current month and the current year are both large.'
        actual='Only the current year is large. The current month stays at 14px.'
      >
        <DtCalendar
          calenderModalClass='example-large-selected'
          initValue={MAY}
        />
      </Bug>

      <Bug
        id='only-hour'
        isFixed
        title='4a. A day with only an hour loses it'
        steps='Look at the time in the input. The initValue has hour 14 and no minute.'
        expected='The time is 14:00.'
        actual='The time is 00:00, and onChange reports 00:00 too.'
      >
        <OnlyHour />
      </Bug>

      <Bug
        id='null-time'
        isFixed
        title='4b. An hour and minute of null crash the picker'
        steps='Click on the button. The types do not allow null, but JSON from an API can have it.'
        expected='The picker is shown, such as with 00:00.'
        actual='The picker throws an error. Without an error boundary, the whole app disappears.'
      >
        <NullTime />
      </Bug>

      <Bug
        id='multi-time'
        isFixed
        title='5. Multiple dates with withTime mix two formats'
        steps='Open the picker and select another day.'
        expected='All dates have the same format.'
        actual='The first date has a time and the new one does not: 2026/12/05 00:00,2026/12/09.'
      >
        <MultiWithTime />
      </Bug>

      <Bug
        id='week-type'
        isFixed
        title='6a. The Week type does not work with type="week"'
        steps='Look at WeekState in the code, and run the type check. Then click on a day: without withTime, the days have no time.'
        expected='useState<Week | null> can be used with onChange, as the Types page says.'
        actual='TypeScript reported an error on onChange. Only Range worked.'
      >
        <WeekState />
      </Bug>

      <Bug
        id='week-with-time'
        isFixed
        title='6b. A week with withTime'
        steps='Open the picker and click on a day. Do not change the time.'
        expected='The week starts at 00:00 and ends at 23:59.'
        actual='This already worked with withTime. Without it (6a), both days had 00:00, and now they have no time.'
      >
        <WeekWithTime />
      </Bug>
    </main>
  )
}

export default App
