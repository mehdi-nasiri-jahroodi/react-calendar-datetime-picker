import { describe, it, expect, vi, afterEach } from 'vitest'
import { useState } from 'react'
import { act, render, fireEvent } from '@testing-library/react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { DtCalendar, DtPicker } from '../../../src'
import type { Day, RangeDate } from '../../../src/types'

const december = (day: number): Day => ({ year: 2026, month: 12, day })
const cell = (day: number, month = 12, year = 2026) =>
  document.querySelector<HTMLElement>(`[id^="day-${year}-${month}-${day}-"]`)!
const wait = (ms = 30) =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))
// Browsers focus a clicked button, fireEvent doesn't
const click = async (element: HTMLElement) => {
  element.focus()
  fireEvent.click(element)
  await wait()
}
const press = async (key: string) => {
  fireEvent.keyDown(document.activeElement!, { key })
  await wait()
}
const days = (value: Day[]) => value.map(({ month, day }) => [month, day])

describe('keyboard after a mouse click', () => {
  it('starts a new range on the clicked end', async () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        initValue={{ from: december(1), to: december(2) }}
        onChange={onChange}
      />
    )
    await click(cell(10))
    await click(cell(20))
    await press('Enter')
    expect(onChange.mock.lastCall![0]).toEqual({ from: december(20), to: null })
  })

  it('works when the parent passes the dates back', async () => {
    const onChange = vi.fn()
    const App = () => {
      const [value, setValue] = useState<RangeDate | null>(null)
      return (
        <DtCalendar
          type='range'
          initValue={
            value?.from
              ? { from: value.from, to: value.to }
              : { from: december(1), to: december(2) }
          }
          onChange={(range, dates) => {
            onChange(range)
            setValue(dates ?? null)
          }}
        />
      )
    }
    render(<App />)
    await click(cell(10))
    await click(cell(20))
    await press('ArrowRight')
    expect(cell(21)).toHaveFocus()
    await press('Enter')
    expect(onChange.mock.lastCall![0]).toMatchObject({
      from: december(21),
      to: null
    })
  })

  it('toggles the clicked date of multiple dates', async () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='multi'
        initValue={[december(10), december(15)]}
        onChange={onChange}
      />
    )
    await click(cell(20))
    await press('Enter')
    expect(days(onChange.mock.lastCall![0])).toEqual([
      [12, 10],
      [12, 15]
    ])

    // Removing the first date doesn't move to the next one
    await click(cell(10))
    await press('Enter')
    expect(days(onChange.mock.lastCall![0])).toEqual([
      [12, 15],
      [12, 10]
    ])
  })

  it('toggles a clicked date of the next month', async () => {
    const onChange = vi.fn()
    render(
      <DtCalendar type='multi' initValue={[december(10)]} onChange={onChange} />
    )
    await click(cell(1, 1, 2027))
    expect(days(onChange.mock.lastCall![0])).toEqual([
      [12, 10],
      [1, 1]
    ])
    await press('Enter')
    expect(days(onChange.mock.lastCall![0])).toEqual([[12, 10]])
    await press('ArrowRight')
    expect(cell(2, 1, 2027)).toHaveFocus()
  })
})

describe('keyboard after picking a day of a week', () => {
  const show = (from: number, to: number) => (
    <DtCalendar
      type='week'
      initValue={{ from: december(from), to: december(to) }}
    />
  )

  // December 16, 2026 is a Wednesday
  it.each([
    ['ArrowDown', 23],
    ['ArrowUp', 9],
    ['ArrowRight', 17],
    ['ArrowLeft', 15]
  ])('continues from the clicked day with %s', async (key, expected) => {
    render(show(6, 12))
    await click(cell(16))
    await press(key)
    expect(cell(expected)).toHaveFocus()
  })

  it('continues from the day picked with Enter', async () => {
    render(show(6, 12))
    await click(cell(16))
    await press('ArrowDown')
    await press('Enter')
    await press('ArrowRight')
    expect(cell(24)).toHaveFocus()
  })

  it('starts at the first day of another week from the app', async () => {
    const { rerender } = render(show(6, 12))
    rerender(show(20, 26))
    await wait()
    expect(cell(20)).toHaveAttribute('tabindex', '0')
  })
})

describe('arrow keys with disabled days', () => {
  const setup = async (
    day: Day,
    isDateDisabled: (date: Day) => boolean,
    numberOfMonths: 1 | 2 = 1
  ) => {
    const onMonthNavigate = vi.fn()
    render(
      <DtCalendar
        initValue={day}
        constraints={{ isDateDisabled }}
        numberOfMonths={numberOfMonths}
        onMonthNavigate={onMonthNavigate}
      />
    )
    cell(day.day, day.month).focus()
    return onMonthNavigate
  }

  it('continues in the next month', async () => {
    await setup(december(20), ({ month, day }) => month === 12 && day > 20)
    await press('ArrowRight')
    expect(cell(1, 1, 2027)).toHaveFocus()
    await press('ArrowLeft')
    expect(cell(20)).toHaveFocus()
  })

  it('skips whole months', async () => {
    const onMonthNavigate = await setup(
      { year: 2026, month: 9, day: 30 },
      ({ month }) => month === 10 || month === 11
    )
    await press('ArrowRight')
    expect(cell(1)).toHaveFocus()
    expect(onMonthNavigate.mock.calls).toEqual([['next'], ['next'], ['next']])
  })

  it('does not navigate when the day is already displayed', async () => {
    const onMonthNavigate = await setup(
      { year: 2026, month: 11, day: 20 },
      ({ month, day }) => month === 11 && day > 20,
      2
    )
    await press('ArrowRight')
    expect(cell(1)).toHaveFocus()
    expect(onMonthNavigate).not.toHaveBeenCalled()
  })

  it('stays when there is no other day', async () => {
    const onMonthNavigate = await setup(
      december(1),
      ({ year, month }) => year < 2026 || month < 12
    )
    await press('ArrowLeft')
    expect(cell(1)).toHaveFocus()
    expect(onMonthNavigate).not.toHaveBeenCalled()
  })
})

it('closes an open picker when it gets disabled', async () => {
  const { rerender } = render(<DtPicker initValue={december(10)} />)
  fireEvent.click(document.querySelector('.calendar-picker-input')!)
  expect(document.querySelector('[role=dialog]')).toBeInTheDocument()

  rerender(<DtPicker initValue={december(10)} isDisabled />)
  expect(document.querySelector('[role=dialog]')).not.toBeInTheDocument()

  // It doesn't open again on its own
  rerender(<DtPicker initValue={december(10)} />)
  expect(document.querySelector('[role=dialog]')).not.toBeInTheDocument()
})

describe('today in a page from the server', () => {
  let root: Root | undefined
  const container = document.createElement('div')

  afterEach(() => {
    act(() => root?.unmount())
    container.remove()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  const onRecoverableError = vi.fn()
  const openLater = async (builtAt: Date, openedAt: Date) => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(builtAt)
    container.innerHTML = renderToString(<DtCalendar />)
    document.body.append(container)
    vi.setSystemTime(openedAt)
    await act(async () => {
      root = hydrateRoot(container, <DtCalendar />, {
        onRecoverableError
      })
    })
    return [...container.querySelectorAll('.calendar-day-today')]
  }

  it('is the day the page is opened', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const today = await openLater(
      new Date(2026, 11, 10),
      new Date(2026, 11, 27)
    )
    expect(today).toEqual([cell(27)])
    expect(cell(27)).toHaveAttribute('aria-current', 'date')
    expect(cell(27)).toHaveAttribute('tabindex', '0')
    expect(cell(10)).not.toHaveAttribute('aria-current')
    expect(cell(10)).toHaveAttribute('tabindex', '-1')
    // No hydration mismatch
    expect(error).not.toHaveBeenCalled()
  })

  it('is right when the page is opened in another month', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const today = await openLater(new Date(2026, 11, 10), new Date(2027, 0, 5))
    expect(today).toEqual([cell(5, 1, 2027)])
    expect(cell(5, 1, 2027)).toHaveAttribute('tabindex', '0')
    expect(onRecoverableError).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
  })
})
