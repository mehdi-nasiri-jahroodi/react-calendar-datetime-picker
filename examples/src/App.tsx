import { useState, type ReactNode } from 'react'
import {
  DtCalendar,
  DtPicker,
  type Day,
  type Range
} from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

const pad = (value = 0) => String(value).padStart(2, '0')
const formatDay = (day?: Day | null) =>
  day ? `${day.year}-${pad(day.month)}-${pad(day.day)}` : 'nothing'
const formatDayTime = (day?: Day | null) =>
  day ? `${formatDay(day)} ${pad(day.hour)}:${pad(day.minute)}` : 'nothing'

function Example(props: { title: string; steps: string; children: ReactNode }) {
  return (
    <section className='example-section'>
      <h2>{props.title}</h2>
      <p className='description'>{props.steps}</p>
      {props.children}
    </section>
  )
}

function FocusExample() {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <>
      <pre className='result-display' style={{ margin: '0 0 12px' }}>
        Button behind the calendar: {isFocused ? 'FOCUSED' : 'not focused'}
      </pre>
      <DtPicker initValue={{ year: 2026, month: 12, day: 9 }} />
      <button
        type='button'
        style={{ marginTop: 12 }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      >
        Button behind the calendar
      </button>
    </>
  )
}

function WeekExample() {
  const [week, setWeek] = useState<Range | null>(null)

  return (
    <>
      <DtCalendar
        type='week'
        initValue={{ year: 2026, month: 12, day: 22 }}
        constraints={{ minDate: { year: 2026, month: 12, day: 16 } }}
        onChange={setWeek}
      />
      <pre className='result-display'>
        Selected: {formatDay(week?.from)} to {formatDay(week?.to)}
      </pre>
    </>
  )
}

function YesterdayExample() {
  const [range, setRange] = useState<Range | null>(null)

  return (
    <>
      <DtCalendar
        type='range'
        withTime
        presetRanges={{ yesterday: true }}
        onChange={setRange}
      />
      <pre className='result-display'>
        From: {formatDayTime(range?.from)}
        {'\n'}To: {formatDayTime(range?.to)}
      </pre>
    </>
  )
}

function TextExample() {
  const [text, setText] = useState<string | null>('05/12/2026')

  return (
    <>
      <DtCalendar
        initValue={text}
        dateFormat='DD/MM/YYYY HH:mm'
        onChange={(_day, _date, value) => setText(value ?? null)}
      />
      <pre className='result-display'>Text: {text}</pre>
    </>
  )
}

function ImpossibleDateExample() {
  const [error, setError] = useState('no error')

  return (
    <>
      <DtPicker
        initValue='2024/02/31'
        onError={(errors) => setError(errors[0].message)}
      />
      <pre className='result-display'>onError: {error}</pre>
    </>
  )
}

function NowExample() {
  const [count, setCount] = useState(0)

  return (
    <>
      <DtCalendar withTime initValue={new Date()} />
      <button
        type='button'
        style={{ marginTop: 12 }}
        onClick={() => setCount(count + 1)}
      >
        Render again ({count})
      </button>
    </>
  )
}

function App() {
  return (
    <main className='app-main'>
      <Example
        title='1. Tab key in an open picker'
        steps='Click the input to open the calendar, then press Tab once. Expected: the focus stays in the calendar. Before: it moved to the button behind it.'
      >
        <FocusExample />
      </Example>

      <Example
        title='2. Week selection with minDate'
        steps='minDate is December 16, 2026. Click December 17. Expected: nothing happens, because the week has disabled days. December 20 still works. Before: the selection was December 13 to 19.'
      >
        <WeekExample />
      </Example>

      <Example
        title='3. Yesterday preset with time'
        steps='Click Yesterday. Expected: from 00:00 to 23:59. Before: from 00:00 to 00:00, so the range was empty.'
      >
        <YesterdayExample />
      </Example>

      <Example
        title='4. initValue text with dateFormat'
        steps='Both pickers use dateFormat DD/MM/YYYY. Expected: 05/12/2026 and 25/12/2026. Before: the first showed 12/05/2026 (May 12) and the second was empty.'
      >
        <p>initValue=&quot;05/12/2026&quot;</p>
        <DtPicker initValue='05/12/2026' dateFormat='DD/MM/YYYY' />
        <p style={{ marginTop: 12 }}>initValue=&quot;25/12/2026&quot;</p>
        <DtPicker initValue='25/12/2026' dateFormat='DD/MM/YYYY' />
      </Example>

      <Example
        title='5. onChange text as initValue, format with time'
        steps='dateFormat is DD/MM/YYYY HH:mm without withTime. Expected: December 5 is selected, and other days can be selected. Before: it switched between May 12 and December 5 forever.'
      >
        <TextExample />
      </Example>

      <Example
        title='6. Impossible date'
        steps='initValue is 2024/02/31. Expected: the input is empty and onError reports it. Before: it became March 2.'
      >
        <ImpossibleDateExample />
      </Example>

      <Example
        title='7. new Date() with time'
        steps='Select another day, wait until the minute changes, then click Render again. Expected: your day stays selected. Before: it went back to today.'
      >
        <NowExample />
      </Example>

      <Example
        title='8. Focus in the month and year view'
        steps='Open the picker, click the month, then press Tab or Shift+Tab. Expected: the focus starts on December and stays in the calendar. The year view works the same way. Before: the focus was lost.'
      >
        <DtPicker initValue={{ year: 2026, month: 12, day: 9 }} />
      </Example>

      <Example
        title='9. Label for the input'
        steps='Inspect the input and look at its name in the Accessibility tab, or use a screen reader. Expected: "Birthday". Before: "Select date".'
      >
        <label htmlFor='birthday'>Birthday</label>
        <DtPicker inputId='birthday' />
      </Example>

      <Example
        title='10. Opening the picker again'
        steps='Open the picker, go to another month or the year view, and press Escape. Then open it again. Expected: it shows December 9, 2026. Before: it showed the last month or view.'
      >
        <DtPicker initValue={{ year: 2026, month: 12, day: 9 }} />
      </Example>
    </main>
  )
}

export default App
