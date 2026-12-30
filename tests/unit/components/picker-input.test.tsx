import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { DtCalendar, DtPicker } from '../../../src'
import { dayId } from './calendar-helpers'

const day = { year: 2026, month: 12, day: 9 }
const input = () =>
  document.querySelector<HTMLInputElement>('.calendar-picker-input')!

afterEach(() => {
  vi.restoreAllMocks()
})

describe('isRequired', () => {
  it('makes a form invalid until a date is selected', () => {
    render(
      <form>
        <DtPicker isRequired initValue={null} />
      </form>
    )
    const form = document.querySelector('form')!
    expect(form.checkValidity()).toBe(false)

    fireEvent.change(input(), { target: { value: 'typed text' } })
    expect(input()).toHaveValue('')

    fireEvent.click(input())
    fireEvent.click(document.querySelector('.calendar-day:not([disabled])')!)
    expect(form.checkValidity()).toBe(true)
  })

  it('is off by default', () => {
    render(<DtPicker />)
    expect(input().required).toBe(false)
    expect(input().readOnly).toBe(true)
  })
})

it('the clear button disappears with the last of multiple days', () => {
  render(<DtPicker type='multi' clearBtn initValue={[day]} />)
  const clear = () => document.querySelector('.calendar-picker-clear')
  expect(clear()).not.toBeNull()
  fireEvent.click(input())
  fireEvent.click(document.querySelector('[id^="day-2026-12-9-"]')!)
  expect(clear()).toBeNull()
})

describe('timestamp 0', () => {
  const epoch = new Date(0)
  const id = `day-${epoch.getFullYear()}-${epoch.getMonth() + 1}-${epoch.getDate()}`
  const selected = () =>
    Array.from(document.querySelectorAll('.calendar-day-selected'), dayId)

  it('is a valid initValue', () => {
    const { unmount } = render(<DtCalendar initValue={0} />)
    expect(selected()).toEqual([id])
    unmount()
    render(<DtCalendar type='range' initValue={{ from: 0, to: 0 }} />)
    expect(selected()).toEqual([id])
  })

  it('is a valid minDate', () => {
    render(<DtCalendar initValue={0} constraints={{ minDate: 0 }} />)
    expect(document.querySelector(`[id^="${id}-"]`)).toBeEnabled()
    fireEvent.click(document.querySelector('.calendar-nav-prev')!)
    expect(
      document.querySelectorAll('.calendar-day:not([disabled])').length
    ).toBeLessThan(15)
  })
})

it('closes when the input scrolls out of view', () => {
  render(<DtPicker initValue={day} />)
  fireEvent.click(input())
  const place = (top: number) =>
    vi
      .spyOn(input(), 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(10, top, 200, 40))
  const isOpen = () => !!document.querySelector('[role=dialog]')

  place(-20)
  fireEvent.scroll(window)
  expect(isOpen()).toBe(true)
  place(-50)
  fireEvent.scroll(window)
  expect(isOpen()).toBe(false)
})
