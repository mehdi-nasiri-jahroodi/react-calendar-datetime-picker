import type { ReactNode } from 'react'
import { DtCalendar, DtPicker } from 'react-calendar-datetime-picker'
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

function MobileExample() {
  return (
    <div style={{ padding: 16 }}>
      <DtPicker
        numberOfMonths={3}
        initValue={{ year: 2026, month: 12, day: 9 }}
      />
    </div>
  )
}

function OpenAboveExample() {
  return (
    <div style={{ padding: '540px 16px 0' }}>
      <DtPicker initValue={{ year: 2026, month: 4, day: 9 }} />
    </div>
  )
}

// These examples depend on the size of the window, so each one is shown in an
// iframe that loads this page with ?example=...
const framedExamples: Record<string, () => ReactNode> = {
  mobile: MobileExample,
  above: OpenAboveExample
}

function Frame(props: { example: string; title: string; width: number }) {
  return (
    <iframe
      src={`?example=${props.example}`}
      title={props.title}
      style={{
        display: 'block',
        width: props.width,
        maxWidth: '100%',
        height: 640,
        border: '1px solid #999'
      }}
    />
  )
}

function App() {
  const example = new URLSearchParams(window.location.search).get('example')
  const FramedExample = example ? framedExamples[example] : undefined
  if (FramedExample) return <FramedExample />

  return (
    <main className='app-main'>
      <Example
        title='0. Wheel time picker'
        steps='Scroll, drag, click or use the arrow keys on the wheels. From left to right: 12 hours, 24 hours, a dark range, and Persian. The input below opens a popup.'
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          <DtCalendar
            withTime
            timePickerStyle='wheel'
            dateFormat='YYYY/MM/DD hh:mm A'
            initValue={{ year: 2026, month: 12, day: 9, hour: 12, minute: 0 }}
          />
          <DtCalendar
            withTime
            timePickerStyle='wheel'
            initValue={{ year: 2026, month: 12, day: 9, hour: 14, minute: 37 }}
          />
          <DtCalendar
            dark
            type='range'
            withTime
            timePickerStyle='wheel'
            dateFormat='YYYY/MM/DD hh:mm A'
            initValue={{
              from: { year: 2026, month: 12, day: 9, hour: 9, minute: 30 },
              to: { year: 2026, month: 12, day: 9, hour: 17, minute: 0 }
            }}
          />
          <DtCalendar
            withTime
            timePickerStyle='wheel'
            calendarSystem='jalali'
            locale='fa'
            dateFormat='YYYY/MM/DD hh:mm A'
            initValue={{ year: 1405, month: 9, day: 18, hour: 9, minute: 5 }}
          />
        </div>
        <div style={{ marginTop: 24 }}>
          <DtPicker withTime showTimeInput timePickerStyle='wheel' />
        </div>
      </Example>

      <Example
        title='1. Picker inside a transformed element'
        steps='Click the input. Expected: the calendar opens directly below it. Before: it opened too far to the right and too low, because the box has a CSS transform, like many modal dialogs.'
      >
        <div
          style={{
            width: 340,
            marginLeft: 200,
            padding: 20,
            border: '1px solid #999',
            borderRadius: 8,
            transform: 'translateX(0)'
          }}
        >
          <DtPicker initValue={{ year: 2026, month: 12, day: 9 }} />
        </div>
      </Example>

      <Example
        title='2. Three months on a phone'
        steps='The frame is 375px wide, like a phone. Click the input. Expected: all months and the Next button can be reached. Before: only the first month fit, and the Next button was outside the screen.'
      >
        <Frame example='mobile' title='Three months on a phone' width={375} />
      </Example>

      <Example
        title='3. Calendar that opens above the input'
        steps='Click the input at the bottom of the frame, then click Next once to go from April to May 2026. Expected: the calendar stays above the input. Before: May has one more week, so the calendar grew down and covered the input.'
      >
        <Frame
          example='above'
          title='Calendar that opens above the input'
          width={375}
        />
      </Example>

      <Example
        title='4. Dark picker input'
        steps='Look at the input, then click it. Expected: the input and the calendar are both dark. Before: only the calendar was dark, and the input stayed white.'
      >
        <div style={{ padding: 20, borderRadius: 8, background: '#111827' }}>
          <DtPicker dark initValue={{ year: 2026, month: 12, day: 9 }} />
        </div>
      </Example>
    </main>
  )
}

export default App
