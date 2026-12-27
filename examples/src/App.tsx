import { DtCalendar, DtPicker } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'

// Wednesday, December 30, 2026
const day = { year: 1405, month: 10, day: 9 }

const locales = [undefined, 'fa', 'en', 'de', 'es', 'fr', 'ko'] as const

function App() {
  return (
    <main className='app-main' style={{ padding: 24 }}>
      <h1>Jalali calendar in every locale</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
        {locales.map((locale) => (
          <section key={locale ?? 'default'} style={{ width: 308 }}>
            <h2>{locale ?? 'No locale (fa)'}</h2>
            <DtPicker calendarSystem='jalali' locale={locale} initValue={day} />
            <div style={{ height: 12 }} />
            <DtCalendar
              calendarSystem='jalali'
              locale={locale}
              initValue={day}
              todayBtn
            />
          </section>
        ))}
      </div>
    </main>
  )
}

export default App
