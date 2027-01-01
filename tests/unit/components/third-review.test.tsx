import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { DtCalendar } from '../../../src/components/DtCalendar'
import { DtPicker } from '../../../src/components/DtPicker'
import type { Day, Range } from '../../../src/types'

const DECEMBER_10: Day = { year: 2026, month: 12, day: 10 }

const clickDay = (day: number) =>
  fireEvent.click(
    screen.getByRole('gridcell', { name: new RegExp(`^${day} December 2026`) })
  )

const getInput = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('.calendar-picker-input')!

const getTimes = (container: HTMLElement) =>
  [...container.querySelectorAll('select')].map((select) => select.value)

describe('changing withTime', () => {
  it('keeps the selected date of a picker with a fixed initValue', () => {
    const onChange = vi.fn()
    const picker = (withTime: boolean, initValue: Day = DECEMBER_10) => (
      <DtPicker
        initValue={initValue}
        onChange={onChange}
        withTime={withTime}
        showTimeInput
      />
    )
    const { container, rerender } = render(picker(false))
    const input = getInput(container)
    fireEvent.click(input)
    clickDay(20)
    expect(onChange).toHaveBeenCalledTimes(1)

    rerender(picker(true))
    expect(input.value).toBe('2026/12/20 00:00')
    rerender(picker(false))
    expect(input.value).toBe('2026/12/20')
    rerender(picker(true))
    expect(input.value).toBe('2026/12/20 00:00')
    expect(onChange).toHaveBeenCalledTimes(1)

    // A new initValue still replaces the selection
    rerender(picker(true, { ...DECEMBER_10, day: 12 }))
    expect(input.value).toBe('2026/12/12 00:00')
  })

  it('uses an initValue that changes together with withTime', () => {
    const picker = (withTime: boolean, initValue: Day) => (
      <DtPicker initValue={initValue} withTime={withTime} showTimeInput />
    )
    const { container, rerender } = render(picker(false, DECEMBER_10))
    const input = getInput(container)
    fireEvent.click(input)
    clickDay(20)

    rerender(picker(true, { ...DECEMBER_10, hour: 14, minute: 30 }))
    expect(input.value).toBe('2026/12/10 14:30')
  })

  it('keeps the selected time when it is turned off and on', () => {
    const calendar = (withTime: boolean) => (
      <DtCalendar initValue={DECEMBER_10} withTime={withTime} />
    )
    const { container, rerender } = render(calendar(true))
    clickDay(20)
    fireEvent.change(container.querySelectorAll('select')[0], {
      target: { value: '14' }
    })
    rerender(calendar(false))
    rerender(calendar(true))
    expect(getTimes(container)).toEqual(['14', '0'])
  })

  it('still clears a date that is not allowed anymore', () => {
    const { container, rerender } = render(
      <DtPicker initValue={DECEMBER_10} showTimeInput />
    )
    rerender(
      <DtPicker
        initValue={DECEMBER_10}
        showTimeInput
        withTime
        constraints={{ minDate: '2026-12-15' }}
      />
    )
    expect(getInput(container).value).toBe('')
  })

  it.each(['range', 'week'] as const)(
    'ends a selected %s at 23:59 without an initValue',
    (type) => {
      const calendar = (withTime: boolean) => (
        <DtCalendar
          type={type}
          withTime={withTime}
          constraints={{ maxDate: '2026-12-31' }}
        />
      )
      vi.useFakeTimers({ now: new Date(2026, 11, 1), toFake: ['Date'] })
      try {
        const { container, rerender } = render(calendar(false))
        clickDay(15)
        if (type === 'range') clickDay(18)
        rerender(calendar(true))
        expect(getTimes(container)).toEqual(['0', '0', '23', '59'])
      } finally {
        vi.useRealTimers()
      }
    }
  )

  it('adds the times to a value that the app passes back', () => {
    function App({ withTime }: { withTime: boolean }) {
      const [range, setRange] = useState<Range | null>({
        from: DECEMBER_10,
        to: { ...DECEMBER_10, day: 12 }
      })
      return (
        <DtPicker
          type='range'
          initValue={range}
          onChange={setRange}
          withTime={withTime}
          showTimeInput
        />
      )
    }
    const { container, rerender } = render(<App withTime={false} />)
    rerender(<App withTime />)
    expect(getInput(container).value).toBe(
      'From 2026/12/10 00:00 To 2026/12/12 23:59'
    )
  })
})

describe('click on the label of an open picker', () => {
  // The browser sends mousedown first, and then the click. The picker only
  // listens for clicks outside after a short delay.
  const click = (element: Element) => {
    fireEvent.mouseDown(element)
    fireEvent.click(element)
    act(() => vi.advanceTimersByTime(200))
  }
  const isOpen = () => screen.queryByRole('dialog') !== null

  const withTimers = (run: () => void) => () => {
    vi.useFakeTimers()
    try {
      run()
    } finally {
      vi.useRealTimers()
    }
  }

  it(
    'closes it with a label next to the picker',
    withTimers(() => {
      render(
        <>
          <label htmlFor='start'>Start</label>
          <DtPicker inputId='start' />
          <label htmlFor='name'>Name</label>
          <input id='name' />
        </>
      )
      click(screen.getByText('Start'))
      expect(isOpen()).toBe(true)
      click(screen.getByText('Start'))
      expect(isOpen()).toBe(false)

      click(screen.getByText('Start'))
      click(screen.getByText('Name'))
      expect(isOpen()).toBe(false)
    })
  )

  it(
    'closes it with a label around the picker, and with a button in the label',
    withTimers(() => {
      render(
        <label>
          <span>Start</span>
          <DtPicker />
          <button type='button'>Help</button>
        </label>
      )
      click(screen.getByText('Start'))
      expect(isOpen()).toBe(true)
      click(screen.getByText('Start'))
      expect(isOpen()).toBe(false)

      click(screen.getByText('Start'))
      click(screen.getByText('Help'))
      expect(isOpen()).toBe(false)
    })
  )
})
