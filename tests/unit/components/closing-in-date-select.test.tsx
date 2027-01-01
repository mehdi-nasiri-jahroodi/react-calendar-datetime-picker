import { StrictMode, useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import type { Day } from '@/types'

const december = (day: number): Day => ({ year: 2026, month: 12, day })
const click = (day: number) =>
  fireEvent.click(
    document.querySelector(`[aria-label^="${day} December 2026"]`)!
  )

describe('an app that removes the calendar in onDateSelect', () => {
  it.each([
    ['single', december(5), december(10)],
    ['multi', [december(5)], [december(5), december(10)]],
    [
      'range',
      { from: december(5), to: null },
      { from: december(5), to: december(10) }
    ]
  ])('still gets the value of %s in onChange', (type, initValue, expected) => {
    const onChange = vi.fn()
    function App() {
      const [isOpen, setIsOpen] = useState(true)
      const props = { type, initValue, onChange } as object
      return isOpen ? (
        <DtCalendar {...props} onDateSelect={() => setIsOpen(false)} />
      ) : null
    }
    render(<App />)
    click(10)
    expect(document.querySelector('.calendar-core')).toBeNull()
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toMatchObject(expected)
  })

  it('still gets the value of a picker', () => {
    const onChange = vi.fn()
    function App() {
      const [key, setKey] = useState(0)
      return (
        <DtPicker
          key={key}
          initValue={december(5)}
          onChange={onChange}
          onDateSelect={() => setKey(key + 1)}
        />
      )
    }
    render(<App />)
    fireEvent.click(screen.getByRole('textbox'))
    click(10)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange.mock.calls[0][0]).toMatchObject(december(10))
  })
})

describe('the callbacks of a click', () => {
  it('run once each, onDateSelect first', () => {
    const calls: string[] = []
    render(
      <StrictMode>
        <DtCalendar
          initValue={december(5)}
          onChange={() => calls.push('onChange')}
          onDateSelect={() => calls.push('onDateSelect')}
        />
      </StrictMode>
    )
    click(10)
    expect(calls).toEqual(['onDateSelect', 'onChange'])
  })
})
