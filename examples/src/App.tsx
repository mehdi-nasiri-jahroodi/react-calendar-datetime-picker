import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  dayToString,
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

function Checkbox(props: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <p>
      <label>
        <input
          type='checkbox'
          checked={props.checked}
          onChange={(e) => props.onChange(e.target.checked)}
        />{' '}
        {props.label}
      </label>
    </p>
  )
}

const showDay = (day: Day | null) => (day ? dayToString(day) : 'nothing yet')

const showRange = (range: Range | Week | null) =>
  range
    ? `${dayToString(range.from)} - ${range.to ? dayToString(range.to) : '…'}`
    : 'nothing yet'

// --- 1. withTime changes ---

const DECEMBER_10: Day = { year: 2026, month: 12, day: 10 }

function TimeReplacesDate() {
  const [withTime, setWithTime] = useState(false)
  const [picked, setPicked] = useState<Day | null>(null)
  return (
    <>
      <Checkbox label='Add a time' checked={withTime} onChange={setWithTime} />
      <DtPicker
        initValue={DECEMBER_10}
        onChange={setPicked}
        withTime={withTime}
        showTimeInput
      />
      <Result>The app has: {showDay(picked)}</Result>
    </>
  )
}

function TimeNotReported() {
  const [withTime, setWithTime] = useState(false)
  const [range, setRange] = useState<Range | null>({
    from: { year: 2026, month: 12, day: 20 },
    to: { year: 2026, month: 12, day: 25 }
  })
  return (
    <>
      <Checkbox label='Add a time' checked={withTime} onChange={setWithTime} />
      <DtPicker
        type='range'
        initValue={range}
        onChange={setRange}
        withTime={withTime}
        showTimeInput
      />
      <Result>The app has: {JSON.stringify(range)}</Result>
    </>
  )
}

function TimeWithoutInitValue() {
  const [withTime, setWithTime] = useState(false)
  return (
    <>
      <Checkbox label='Add a time' checked={withTime} onChange={setWithTime} />
      <DtCalendar type='range' withTime={withTime} />
    </>
  )
}

// --- 2. Limits or the start of the week change ---

const JANUARY_5: Day = { year: 2027, month: 1, day: 5 }

function LimitExample({ initValue }: { initValue?: Day }) {
  const [isLate, setIsLate] = useState(false)
  const [picked, setPicked] = useState<Day | null>(null)
  return (
    <>
      <Checkbox
        label='Disable January 1 to 14'
        checked={isLate}
        onChange={setIsLate}
      />
      <DtPicker
        initValue={initValue}
        onChange={setPicked}
        constraints={{
          minDate: isLate ? '2027-01-15' : '2027-01-01',
          maxDate: '2027-01-31'
        }}
      />
      <Result>The app has: {showDay(picked)}</Result>
    </>
  )
}

function WeekStartReplacesWeek() {
  const [isMonday, setIsMonday] = useState(false)
  const [week, setWeek] = useState<Week | null>(null)
  return (
    <>
      <Checkbox
        label='Weeks start on Monday'
        checked={isMonday}
        onChange={setIsMonday}
      />
      <DtCalendar
        type='week'
        initValue='2026-12-10'
        onChange={setWeek}
        weekStart={isMonday ? 1 : 0}
      />
      <Result>The app has: {showRange(week)}</Result>
    </>
  )
}

// --- 3. The layout moves while the calendar is open ---

function LayoutMoves() {
  const [range, setRange] = useState<Range | null>(null)
  return (
    <>
      {range && !range.to && (
        <p style={{ margin: 0, height: 40 }}>Select the last day</p>
      )}
      <DtPicker type='range' initValue={range} onChange={setRange} />
    </>
  )
}

// --- 4. A click on the label ---

// The label is beside the input, so the open calendar never covers it
const LABEL_ROW = { display: 'flex', alignItems: 'center', gap: 12 }

function LabelNextToPicker() {
  const [date, setDate] = useState<Day | null>(null)
  return (
    <div style={LABEL_ROW}>
      <label htmlFor='departure'>Departure</label>
      <DtPicker inputId='departure' initValue={date} onChange={setDate} />
    </div>
  )
}

function LabelAroundPicker() {
  const [date, setDate] = useState<Day | null>(null)
  return (
    <label style={LABEL_ROW}>
      <span>Return</span>
      <DtPicker initValue={date} onChange={setDate} />
    </label>
  )
}

function App() {
  return (
    <main className='app-main'>
      <h1>Bugs found in the third review of PR 64</h1>

      <Bug
        id='time-replaces-date'
        isFixed
        title='1a. Changing withTime replaces the selected date'
        steps='Select December 20 in the picker. Then tick "Add a time".'
        expected='December 20 stays selected.'
        actual='The input shows 2026/12/10 00:00, the old initValue. The app still has December 20.'
      >
        <TimeReplacesDate />
      </Bug>

      <Bug
        id='time-not-reported'
        title='1b. The app does not get the times that the calendar adds'
        steps='Tick "Add a time". Here the app passes the selected value back.'
        expected='The input and the app have the same times.'
        actual='The input shows 00:00 and 23:59, but the value of the app has no hour and minute, and onChange does not run.'
      >
        <TimeNotReported />
      </Bug>

      <Bug
        id='time-without-init-value'
        isFixed
        title='1c. Without initValue, the range ends at 00:00'
        steps='Select two days. Then tick "Add a time".'
        expected='The end time is 23:59, as for a range that is selected with withTime.'
        actual='The end time is 00:00.'
      >
        <TimeWithoutInitValue />
      </Bug>

      <Bug
        id='disabled-date-stays'
        title='2a-1. A selected date stays when it becomes disabled'
        steps='Select January 5. Then tick "Disable January 1 to 14".'
        expected='The input is empty, because January 5 is disabled now.'
        actual='The input still shows January 5.'
      >
        <LimitExample />
      </Bug>

      <Bug
        id='allowed-date-removed'
        title='2a-2. A selected date is removed, but it is still allowed'
        steps='The picker starts with initValue January 5. Select January 20. Then tick "Disable January 1 to 14".'
        expected='The input still shows January 20, because it is not disabled.'
        actual='The input is empty. The calendar checks the old initValue (January 5), and not the selected date (January 20).'
      >
        <LimitExample initValue={JANUARY_5} />
      </Bug>

      <Bug
        id='week-start-replaces-week'
        title='2b. Changing weekStart replaces the selected week'
        steps='Select the week of December 22. Then tick "Weeks start on Monday".'
        expected='The selected week stays in the last part of December.'
        actual='The week of December 10 is selected, the old initValue. The app still has the other week.'
      >
        <WeekStartReplacesWeek />
      </Bug>

      <Bug
        id='layout-moves'
        title='3. The open calendar covers its input when the layout moves'
        steps='Open the picker and select the first day. A text appears above the input.'
        expected='The calendar moves down with its input.'
        actual='Only the input moves down, so the calendar covers it.'
      >
        <LayoutMoves />
      </Bug>

      <Bug
        id='label'
        isFixed
        title='4. A click on the label does not close the calendar'
        steps='Click on "Departure" to open the calendar, and click on it again. Do the same with "Return".'
        expected='The second click closes the calendar, like a second click on the input.'
        actual='The calendar closes and opens again right away.'
      >
        <LabelNextToPicker />
        <div style={{ marginTop: 16 }}>
          <LabelAroundPicker />
        </div>
      </Bug>
    </main>
  )
}

export default App
