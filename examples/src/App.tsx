import { Component, useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  dayToString,
  isSameDay,
  type Day,
  type Multi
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

// --- 1. Lost onChange ---

function ClosingPopover() {
  const [isOpen, setIsOpen] = useState(false)
  const [date, setDate] = useState<Day | null>(null)
  const [clicked, setClicked] = useState<Day | null>(null)
  return (
    <>
      <button type='button' onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? 'Close' : 'Open'} the calendar
      </button>
      {isOpen && (
        <DtCalendar
          initValue={date}
          onChange={setDate}
          onDateSelect={(value) => {
            setClicked(value)
            setIsOpen(false)
          }}
        />
      )}
      <Result>
        Day from onDateSelect: {clicked ? dayToString(clicked) : 'none'}
        <br />
        Date from onChange: {date ? dayToString(date) : 'none'}
      </Result>
    </>
  )
}

// --- 2. Limit the number of dates ---

const MAX_DATES = 3

function MaxThreeDates() {
  const [dates, setDates] = useState<Multi>([])
  return (
    <>
      <DtCalendar
        type='multi'
        initValue={dates}
        onChange={(value) => setDates(value ?? [])}
        constraints={{
          isDateDisabled: (day) =>
            dates.length >= MAX_DATES &&
            !dates.some((date) => isSameDay(date, day))
        }}
      />
      <Result>
        The app has {dates.length} of {MAX_DATES} dates:{' '}
        {dates.map((date) => dayToString(date)).join(', ')}
      </Result>
    </>
  )
}

// --- 3. Crash with old dates ---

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
      <Result>The calendar crashed: {this.state.message}</Result>
    )
  }
}

// The empty date of .NET, which some APIs send when there is no limit
const EMPTY_DATE = new Date('0001-01-01T00:00:00')

function OldMinDate() {
  const [isShown, setIsShown] = useState(false)
  const [error, setError] = useState('none')
  if (!isShown) {
    return (
      <button type='button' onClick={() => setIsShown(true)}>
        Show the calendar
      </button>
    )
  }
  return (
    <ErrorBoundary>
      <DtCalendar
        calendarSystem='jalali'
        constraints={{ minDate: EMPTY_DATE }}
        onError={(errors) =>
          setError(errors.map((e) => `${e.field}: ${e.message}`).join(', '))
        }
      />
      <Result>onError: {error}</Result>
    </ErrorBoundary>
  )
}

// --- 5. Popup without its input ---

function ScrollingPanel() {
  return (
    <div
      data-testid='panel'
      style={{
        height: 200,
        width: 360,
        overflow: 'auto',
        border: '2px solid #999',
        padding: 16
      }}
    >
      <p>Open the picker, then scroll down in this panel.</p>
      <DtPicker />
      <div style={{ height: 600 }} />
    </div>
  )
}

function App() {
  return (
    <main className='app-main'>
      <h1>Bugs found in the review of PR 64</h1>

      <Bug
        id='lost-change'
        isFixed
        title='1. onChange does not run when onDateSelect closes the calendar'
        steps='Open the calendar and select a day.'
        expected='Both lines show the selected day.'
        actual='Only onDateSelect ran. The date from onChange was lost.'
      >
        <ClosingPopover />
      </Bug>

      <Bug
        id='max-dates'
        isFixed
        title='2. Select at most 3 dates'
        steps='Select 3 days, and try a 4th. Then deselect one, and select another day.'
        expected='With 3 dates, all other days are disabled. After deselecting one, they can be selected again.'
        actual='The app cut the value back to 3 dates in onChange, but the calendar showed 4.'
      >
        <MaxThreeDates />
      </Bug>

      <Bug
        id='old-date'
        isFixed
        title='3. A very old date crashes the Jalali calendar'
        steps='Click on the button. minDate is 1 January of the year 1, the empty date of .NET.'
        expected='The calendar is shown, and onError reports minDate.'
        actual='The calendar threw an error. Without an error boundary, the whole app disappeared.'
      >
        <OldMinDate />
      </Bug>

      <Bug
        id='detached-popup'
        isFixed
        title='5. The popup stays open when its input is scrolled away'
        steps='Open the picker, and scroll down in the panel until the input is gone.'
        expected='The popup closes, like when the input leaves the window.'
        actual='The popup stayed on the screen without its input.'
      >
        <ScrollingPanel />
      </Bug>
    </main>
  )
}

export default App
