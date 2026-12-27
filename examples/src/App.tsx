import { useState, type ReactNode } from 'react'
import { DtCalendar, DtPicker } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

const day = { year: 2026, month: 12, day: 9, hour: 14, minute: 5 }

function Example(props: { title: string; steps: string; children: ReactNode }) {
  return (
    <section className='example-section'>
      <h2>{props.title}</h2>
      <p className='description'>{props.steps}</p>
      {props.children}
    </section>
  )
}

function RequiredExample() {
  const [text, setText] = useState('not submitted')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        setText('submitted')
      }}
    >
      <DtPicker isRequired clearBtn />
      <button type='submit' style={{ marginTop: 12 }}>
        Submit
      </button>
      <pre className='result-display'>Form: {text}</pre>
    </form>
  )
}

function App() {
  return (
    <main className='app-main'>
      <Example
        title='1. Normal text in dateFormat'
        steps='Expected: "Year: 2026, Month: 12" and "Date: 09/12/2026 at 02:05 PM". Before: letters and colons were missing.'
      >
        <DtPicker initValue={day} dateFormat='Year: YYYY, Month: MM' />
        <div style={{ height: 12 }} />
        <DtPicker
          withTime
          showTimeInput
          initValue={day}
          dateFormat='Date: DD/MM/YYYY at hh:mm A'
        />
      </Example>

      <Example
        title='2. Week across two months'
        steps='Click January 1. Expected: January stays open. Before: it jumped to December.'
      >
        <DtCalendar type='week' initValue={{ year: 2027, month: 1, day: 20 }} />
      </Example>

      <Example
        title='3. Keyboard with two months'
        steps='Click December 15, then use the arrow keys. Expected: the focus moves from December 15. Before: the focus jumped to November.'
      >
        <DtCalendar
          numberOfMonths={2}
          initValue={{ year: 2026, month: 11, day: 9 }}
        />
      </Example>

      <Example
        title='4. isRequired'
        steps='Click Submit without a date. Expected: the browser asks for a value. Then pick a date and submit. Before: the empty form was submitted.'
      >
        <RequiredExample />
      </Example>

      <Example
        title='5. Year view'
        steps='Click the year. Expected: there is no Next button on the right. Before: it was there but did nothing.'
      >
        <DtCalendar initValue={day} />
      </Example>

      <Example
        title='6. Clear button with multiple dates'
        steps='Open the picker and click December 9 to remove it. Expected: the × button disappears. Before: it stayed.'
      >
        <DtPicker type='multi' clearBtn initValue={[day]} />
      </Example>

      <Example
        title='7. Timestamp 0'
        steps='Expected: January 1, 1970 is selected (December 31, 1969 in the Americas). Before: nothing was selected.'
      >
        <DtCalendar initValue={0} />
      </Example>

      <Example
        title='8. Scrolling with an open picker'
        steps='Open the picker and scroll until the input is gone. Expected: the calendar closes. Before: it stayed on the screen.'
      >
        <DtPicker initValue={day} />
        <div style={{ height: '120vh' }} />
      </Example>
    </main>
  )
}

export default App
