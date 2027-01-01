import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DtCalendar, DtPicker, type Day } from 'react-calendar-datetime-picker'
import 'react-calendar-datetime-picker/style.css'
import './App.css'
import type { FocusOptions, Value } from './focus-test'

// React 18 warns about layout effects on the server
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

/** One calendar or picker for the focus tests. The URL has its options. */
export default function FocusApp({ search }: { search: string }) {
  const options = useMemo<FocusOptions>(
    () => JSON.parse(new URLSearchParams(search).get('focus') ?? '{}'),
    [search]
  )
  const { props, picker } = options
  const [value, setValue] = useState(
    (props?.initValue as Value | undefined) ?? null
  )
  const [clickedDate, clickAfterRender] = useState<string | null>(null)
  const otherInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    window.focusTest = {
      setValue,
      clickAfterRender,
      selected: null,
      visited: []
    }
    const onFocus = (event: FocusEvent) =>
      window.focusTest.visited.push((event.target as Element).id)
    document.addEventListener('focusin', onFocus)
    return () => document.removeEventListener('focusin', onFocus)
  }, [])

  useIsomorphicLayoutEffect(() => {
    if (!clickedDate) return
    const day = document.querySelector<HTMLElement>(
      `[id^="day-${clickedDate}-"]`
    )
    day!.focus()
    day!.click()
  }, [clickedDate])

  const calendarProps = {
    ...props,
    initValue: value,
    onChange: (newValue: Value) => {
      setValue(newValue)
      if (options.onChangeFocusesInput) otherInput.current?.focus()
    },
    onMonthNavigate: () => {
      if (options.onMonthNavigateFocusesInput) otherInput.current?.focus()
    },
    onDateSelect: ({ year, month, day }: Day) => {
      window.focusTest.selected = `${year}-${month}-${day}`
    },
    // A new object renders the days again
    ...(clickedDate && { customization: {} })
  } as object

  return (
    <main className='e2e-test-app'>
      <div data-testid='calendar'>
        {picker ? (
          <DtPicker
            {...calendarProps}
            triggerElement={
              picker === 'trigger' ? <span>Choose a date</span> : undefined
            }
          />
        ) : (
          <DtCalendar {...calendarProps} />
        )}
      </div>
      <input id='other' ref={otherInput} aria-label='Other' />
    </main>
  )
}
