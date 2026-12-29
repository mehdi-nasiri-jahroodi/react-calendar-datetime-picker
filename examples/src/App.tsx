import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  type Day,
  type Multi,
  type Range,
  type RangeDate
} from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

/**
 * Every example has the same calendar twice. The first one gives the JavaScript
 * date of onChange back to initValue, and the second one gives the Day object.
 * Both must stay on the same month.
 */
function Example(props: {
  id: string
  title: string
  steps: string
  withDate: ReactNode
  withDay: ReactNode
}) {
  return (
    <section className='example-section' data-testid={props.id}>
      <h2>{props.title}</h2>
      <p className='description'>{props.steps}</p>
      <div className='compare'>
        <div data-testid='date'>
          <h3>Stores the JavaScript Date</h3>
          {props.withDate}
        </div>
        <div data-testid='day'>
          <h3>Stores the Day object</h3>
          {props.withDay}
        </div>
      </div>
    </section>
  )
}

const day = (year: number, month: number, day: number): Day => ({
  year,
  month,
  day
})

function MultiWithDate() {
  const [dates, setDates] = useState<Date[] | null>([new Date(2026, 0, 5)])
  return (
    <DtCalendar
      type='multi'
      initValue={dates}
      onChange={(_value, jsDates) => setDates(jsDates ?? null)}
    />
  )
}

function MultiWithDay() {
  const [days, setDays] = useState<Multi | null>([day(2026, 1, 5)])
  return <DtCalendar type='multi' initValue={days} onChange={setDays} />
}

function SingleWithDate() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 0, 5))
  return (
    <DtCalendar
      initValue={date}
      onChange={(_value, jsDate) => setDate(jsDate ?? null)}
    />
  )
}

function SingleWithDay() {
  const [date, setDate] = useState<Day | null>(day(2026, 1, 5))
  return <DtCalendar initValue={date} onChange={setDate} />
}

function RangeWithDate(props: {
  from?: Date
  to: Date | null
  numberOfMonths?: 1 | 2
  withTime?: boolean
}) {
  const [range, setRange] = useState<RangeDate | null>({
    from: props.from ?? new Date(2026, 11, 10),
    to: props.to
  })
  return (
    <DtCalendar
      type='range'
      numberOfMonths={props.numberOfMonths}
      withTime={props.withTime}
      initValue={range}
      onChange={(_value, jsRange) => setRange(jsRange ?? null)}
    />
  )
}

function RangeWithDay(props: {
  from?: Day
  to: Day | null
  numberOfMonths?: 1 | 2
  withTime?: boolean
}) {
  const [range, setRange] = useState<Range | null>({
    from: props.from ?? day(2026, 12, 10),
    to: props.to
  })
  return (
    <DtCalendar
      type='range'
      numberOfMonths={props.numberOfMonths}
      withTime={props.withTime}
      initValue={range}
      onChange={setRange}
    />
  )
}

function WeekWithDate() {
  const [week, setWeek] = useState<RangeDate | null>({
    from: new Date(2026, 11, 28),
    to: new Date(2027, 0, 3)
  })
  return (
    <DtCalendar
      type='week'
      numberOfMonths={2}
      initValue={week}
      onChange={(_value, jsRange) => setWeek(jsRange ?? null)}
    />
  )
}

function WeekWithDay() {
  const [week, setWeek] = useState<Range | null>({
    from: day(2026, 12, 28),
    to: day(2027, 1, 3)
  })
  return (
    <DtCalendar
      type='week'
      numberOfMonths={2}
      initValue={week}
      onChange={setWeek}
    />
  )
}

function App() {
  return (
    <main className='app-main'>
      <Example
        id='multi'
        title='1. Multiple dates'
        steps='5 January is selected. Go to March with the next button and click on 10 March. The calendar must stay on March. Before the fix, the first one jumped back to January.'
        withDate={<MultiWithDate />}
        withDay={<MultiWithDay />}
      />

      <Example
        id='range'
        title='2. The end of a range in the next month'
        steps='The range starts on 10 December. Go to January with the next button and click on 12 January. The calendar must stay on January. Before the fix, the first one jumped back to December.'
        withDate={<RangeWithDate to={null} />}
        withDay={<RangeWithDay to={null} />}
      />

      <Example
        id='two-months'
        title='3. A new range in the second of two months'
        steps='December and January are shown. Click on 20 January to start a new range. Both months must stay in place. Before the fix, the first one moved to January and February.'
        withDate={
          <RangeWithDate to={new Date(2026, 11, 12)} numberOfMonths={2} />
        }
        withDay={<RangeWithDay to={day(2026, 12, 12)} numberOfMonths={2} />}
      />

      <Example
        id='single'
        title='4. A single date in another month'
        steps='5 January is selected. Go to March with the next button and click on 10 March. The calendar must stay on March. Before the fix, the first one jumped back to January.'
        withDate={<SingleWithDate />}
        withDay={<SingleWithDay />}
      />

      <Example
        id='week-two-months'
        title='5. A week across two months'
        steps='The week from 28 December to 3 January 2027 is selected, with December and January shown. Click on 1 January. The calendar must stay on December and January, and the whole week must stay selected.'
        withDate={<WeekWithDate />}
        withDay={<WeekWithDay />}
      />

      <Example
        id='dst-with-time'
        title='6. A range with time on a day without midnight'
        steps='Open this in the Africa/Cairo timezone, where 24 April 2026 starts at 01:00 instead of 00:00. The range is 10 to 12 March 2026, both at 00:00. Click on 10 March to start a new range, go to April and click on 24 April. The first calendar jumps back to March because the returned end time is 01:00; the second stays on April. In a timezone with midnight on 24 April, both stay on April.'
        withDate={
          <RangeWithDate
            from={new Date(2026, 2, 10, 0, 0)}
            to={new Date(2026, 2, 12, 0, 0)}
            withTime
          />
        }
        withDay={
          <RangeWithDay
            from={{ ...day(2026, 3, 10), hour: 0, minute: 0 }}
            to={{ ...day(2026, 3, 12), hour: 0, minute: 0 }}
            withTime
          />
        }
      />
    </main>
  )
}

export default App
