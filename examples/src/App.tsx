import { useCallback, useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  isBefore,
  startOfDay,
  endOfDay,
  type Day,
  type Multi,
  type Range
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

const day = (
  year: number,
  month: number,
  day: number,
  time?: { hour: number; minute: number }
): Day => ({ year, month, day, ...time })

// --- 1. Month jumps ---

function SortedDates() {
  const [dates, setDates] = useState<Multi>([day(2026, 3, 5), day(2026, 5, 10)])
  return (
    <div data-testid='sorted'>
      <h3>Dates are sorted: go to April, select a day</h3>
      <DtCalendar
        type='multi'
        initValue={dates}
        onChange={(value) =>
          setDates([...(value ?? [])].sort((a, b) => (isBefore(a, b) ? -1 : 1)))
        }
      />
    </div>
  )
}

function FullDays() {
  const [range, setRange] = useState<Range | null>({
    from: day(2026, 1, 20, { hour: 0, minute: 0 }),
    to: null
  })
  return (
    <div data-testid='full-days'>
      <h3>End is set to 23:59: go to February, select a day</h3>
      <DtCalendar
        type='range'
        withTime
        initValue={range}
        onChange={(value) =>
          setRange(
            value?.to
              ? { from: startOfDay(value.from), to: endOfDay(value.to) }
              : value
          )
        }
      />
    </div>
  )
}

function RoundedMinutes() {
  const [date, setDate] = useState<Day | null>(
    day(2026, 3, 5, { hour: 10, minute: 7 })
  )
  return (
    <div data-testid='rounded'>
      <h3>Minutes are rounded to 0: select a day in April</h3>
      <DtCalendar
        withTime
        numberOfMonths={2}
        initValue={date}
        onChange={(value) => setDate(value && { ...value, minute: 0 })}
      />
    </div>
  )
}

// --- 2 and 3. Times of a range ---

const FIRST_QUARTER = {
  custom: [
    { label: 'Q1', range: { from: day(2026, 1, 1), to: day(2026, 3, 31) } }
  ]
}

function PresetTimes() {
  const [text, setText] = useState('')
  return (
    <>
      <DtCalendar
        type='range'
        withTime
        presetRanges={FIRST_QUARTER}
        onChange={(_range, _jsDate, formatted) => setText(formatted ?? '')}
      />
      <Result>{text || 'click on Q1'}</Result>
    </>
  )
}

function BackwardsRange() {
  const [text, setText] = useState('')
  return (
    <>
      <DtCalendar
        type='range'
        withTime
        initValue={{
          from: day(2026, 1, 20, { hour: 9, minute: 0 }),
          to: null
        }}
        onChange={(_range, _jsDate, formatted) => setText(formatted ?? '')}
      />
      <Result>{text || 'select 10 January'}</Result>
    </>
  )
}

// --- 6. Fonts ---

function PersianFont() {
  const [font, setFont] = useState('')
  const readFont = useCallback((element: HTMLDivElement | null) => {
    const name = element?.querySelector('.calendar-day-name')
    if (name) setFont(getComputedStyle(name).fontFamily)
  }, [])
  return (
    <div ref={readFont} data-testid='persian-font'>
      <h3>Persian</h3>
      <DtCalendar calendarSystem='jalali' />
      <Result>Font of the weekdays: {font}</Result>
    </div>
  )
}

function App() {
  return (
    <main className='app-main'>
      <h1>Wrong value or confusing behavior</h1>

      <Bug
        id='month-jump'
        isFixed
        title='1. The calendar jumps to another month'
        steps='Follow the text above each calendar. The app changes the value in onChange and passes it back.'
        expected='The month stays, because the selected day is already visible.'
        actual='The calendar goes to the month of the first date.'
      >
        <div className='compare'>
          <SortedDates />
          <FullDays />
          <RoundedMinutes />
        </div>
      </Bug>

      <Bug
        id='preset-times'
        isFixed
        title='2. A custom preset uses the current time'
        steps='Click on Q1. Its range has no times.'
        expected='From 2026/01/01 00:00 to 2026/03/31 23:59.'
        actual='Both days get the current time, so a part of the first and last day is missing.'
      >
        <PresetTimes />
      </Bug>

      <Bug
        id='backwards-range'
        isFixed
        title='3. The start time moves to the end'
        steps='The start is 20 January, 09:00. Select 10 January, so the range is picked backwards.'
        expected='The start time is still 09:00.'
        actual='The start gets the current time, and the end gets 09:00.'
      >
        <BackwardsRange />
      </Bug>

      <Bug
        id='missing-time'
        isFixed
        title='4. The time jumps from 00:00 to the current time'
        steps='Look at the input, and open the picker. initValue has no time. Then select another day.'
        expected='The input and the calendar show the same time, and it stays the same.'
        actual='The input has no time, and the calendar shows 00:00. Another day gets the current time.'
      >
        <DtPicker withTime showTimeInput initValue={day(2026, 12, 5)} />
      </Bug>

      <h1>Smaller bugs</h1>

      <Bug
        id='weekend-contrast'
        isFixed
        title='5. Selected weekend days of another month are hard to read'
        steps='Compare 4 April with 3 April, in the last row.'
        expected='Both have dark green text.'
        actual='4 April is white on light green.'
      >
        <DtCalendar
          type='range'
          showWeekend
          initValue={{ from: day(2026, 3, 28), to: day(2026, 4, 7) }}
        />
      </Bug>

      <Bug
        id='fonts'
        isFixed
        title='6. The font is not used everywhere'
        steps='Compare the weekdays with the days, and look at the font of the Persian calendar.'
        expected='The first calendar and the input are completely in Georgia. In the Persian calendar, the days have the font of the weekdays.'
        actual='Days, buttons and the input have the font of the browser.'
      >
        <div className='compare'>
          <div className='georgia'>
            <h3>Georgia</h3>
            <DtCalendar calenderModalClass='georgia' />
            <br />
            <DtPicker initValue={day(2026, 12, 5)} />
          </div>
          <PersianFont />
        </div>
      </Bug>
    </main>
  )
}

export default App
