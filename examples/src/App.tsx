import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  dayToString,
  getDifferenceInYears,
  type CalendarConstraintsInput,
  type Day,
  type Range
} from 'react-calendar-datetime-picker'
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

const toText = (date: Day | null | undefined) => {
  if (!date) return '-'
  const weekday = new Date(
    date.year,
    date.month - 1,
    date.day
  ).toLocaleDateString('en', { weekday: 'long' })
  return `${weekday}, ${dayToString(date)}`
}

// Sunday to Saturday
const firstWeek: Range = { from: day(2026, 12, 6), to: day(2026, 12, 12) }

function WeekCalendar(props: { constraints?: CalendarConstraintsInput }) {
  const [picked, setPicked] = useState<Day | null>(null)
  const [week, setWeek] = useState<Range | null>(firstWeek)

  return (
    <>
      <DtCalendar
        type='week'
        initValue={week}
        constraints={props.constraints}
        onDateSelect={setPicked}
        onChange={setWeek}
      />
      <table className='check-table'>
        <tbody>
          <tr>
            <th>onDateSelect: the day you picked</th>
            <td data-testid='picked'>{toText(picked)}</td>
          </tr>
          <tr>
            <th>onChange: from</th>
            <td data-testid='from'>{toText(week?.from)}</td>
          </tr>
          <tr>
            <th>onChange: to</th>
            <td data-testid='to'>{toText(week?.to)}</td>
          </tr>
        </tbody>
      </table>
    </>
  )
}

/** Shows which day has the focus, from its id such as day-2026-12-16 */
function WeekKeyboard() {
  const [focused, setFocused] = useState<Day | null>(null)

  return (
    <div
      onFocus={({ target }) => {
        const [name, year, month, number] = target.id.split('-')
        setFocused(name === 'day' ? day(+year, +month, +number) : null)
      }}
    >
      <DtCalendar type='week' initValue={firstWeek} onChange={() => {}} />
      <table className='check-table'>
        <tbody>
          <tr>
            <th>The focused day</th>
            <td data-testid='focused'>{toText(focused)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

// The expected years are counted by hand
const differences: [Day, Day, number, string][] = [
  [day(2026, 5, 10), day(2000, 5, 10), 26, 'An age, on the birthday'],
  [
    day(2026, 5, 9),
    day(2000, 5, 10),
    25,
    'An age, one day before the birthday'
  ],
  [day(2000, 5, 10), day(2026, 5, 10), -26, 'The same birthday, reversed'],
  [day(2000, 5, 10), day(2026, 5, 9), -25, 'One day before it, reversed'],
  [day(2025, 1, 2), day(2025, 1, 1), 0, 'One day later'],
  [day(2025, 1, 1), day(2025, 1, 2), 0, 'One day earlier. It was -1 before'],
  [day(2025, 1, 1), day(2024, 12, 31), 0, 'One day later, in another year'],
  [day(2024, 12, 31), day(2025, 1, 1), 0, 'One day earlier, in another year']
]

function YearDifferences() {
  return (
    <table className='check-table'>
      <thead>
        <tr>
          <th>date1</th>
          <th>date2</th>
          <th>Expected</th>
          <th>Result</th>
          <th>What it is</th>
        </tr>
      </thead>
      <tbody>
        {differences.map(([date1, date2, expected, reason]) => {
          const result = getDifferenceInYears(date1, date2)
          return (
            <tr key={reason}>
              <td>{dayToString(date1)}</td>
              <td>{dayToString(date2)}</td>
              <td>{expected}</td>
              <td data-testid='years'>
                {result} {result === expected ? '✅' : '❌'}
              </td>
              <td>{reason}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function App() {
  return (
    <main className='app-main'>
      <Example
        title='1. The picked day of a week'
        steps='Click on Wednesday, 16 December. The whole week is selected, from Sunday 13 to Saturday 19, and onDateSelect must give Wednesday 16. Before the fix it gave Sunday 13.'
      >
        <WeekCalendar />
      </Example>

      <Example
        title='2. A week with a disabled day'
        steps='Only Wednesday, 16 December is disabled, but no day from 13 to 19 December can be picked, because that would select the disabled day too. Click on Tuesday 15: nothing must change. Click on Tuesday 22: that week is selected.'
      >
        <WeekCalendar constraints={{ disabledDates: [day(2026, 12, 16)] }} />
      </Example>

      <Example
        title='3. getDifferenceInYears(date1, date2)'
        steps='The number of full years from date2 to date1. It is negative when date1 is the earlier date.'
      >
        <YearDifferences />
      </Example>

      <Example
        title='4. Known bug: the arrow keys after clicking a day of a week'
        steps='Not fixed yet. Click on Wednesday, 16 December, and then press the down arrow key. The focus should move to Wednesday 23, but it moves to Sunday 20. The keyboard continues from the first day of the week, not from the clicked day.'
      >
        <WeekKeyboard />
      </Example>
    </main>
  )
}

export default App
