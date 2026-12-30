import { useState } from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { DtCalendar } from '../../../src/components/DtCalendar'
import type { RangeDate } from '../../../src/types'

// The parent stores the JavaScript dates of onChange and passes them back. They
// have a time of 00:00, and the picked days have no time.

const getMonth = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-month]')!.dataset.month
const goToNextMonth = (container: HTMLElement) =>
  fireEvent.click(container.querySelector('.calendar-nav-next')!)
const clickDay = (container: HTMLElement, day: string) =>
  fireEvent.click(container.querySelector(`[id^="day-${day}-"]`)!)
const getTimes = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLSelectElement>('.time-selector-hour')].map(
    ({ value }) => value
  )

function MultiCalendar(props: { withTime?: boolean }) {
  const [dates, setDates] = useState<Date[] | null>([new Date(2026, 0, 5)])
  return (
    <DtCalendar
      type='multi'
      withTime={props.withTime}
      initValue={dates}
      onChange={(_value, jsDates) => setDates(jsDates ?? null)}
    />
  )
}

function RangeCalendar(props: {
  from: Date
  to: Date | null
  numberOfMonths?: 1 | 2
  withTime?: boolean
}) {
  const { from, to, ...calendarProps } = props
  const [range, setRange] = useState<RangeDate | null>({ from, to })
  return (
    <>
      <DtCalendar
        type='range'
        {...calendarProps}
        initValue={range}
        onChange={(_value, jsRange) => setRange(jsRange ?? null)}
      />
      <button
        data-testid='set'
        onClick={() => setRange({ from: new Date(2027, 4, 3), to: null })}
      />
    </>
  )
}

function SingleCalendar() {
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 10))
  return (
    <DtCalendar
      numberOfMonths={2}
      initValue={date}
      onChange={(_value, jsDate) => setDate(jsDate ?? null)}
    />
  )
}

function WeekCalendar() {
  const [week, setWeek] = useState<RangeDate | null>({
    from: new Date(2026, 11, 6),
    to: new Date(2026, 11, 12)
  })
  return (
    <DtCalendar
      type='week'
      numberOfMonths={2}
      initValue={week}
      onChange={(_value, jsWeek) => setWeek(jsWeek ?? null)}
    />
  )
}

describe('passing the JavaScript dates of onChange back to initValue', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it.each([false, true])(
    'stays on the month of the last of multiple dates, withTime: %s',
    (withTime) => {
      const { container } = render(<MultiCalendar withTime={withTime} />)
      goToNextMonth(container)
      goToNextMonth(container)
      clickDay(container, '2026-3-10')

      expect(getMonth(container)).toBe('2026-3')
      expect(container.querySelector('[id^="day-2026-3-10-"]')).toHaveClass(
        'calendar-day-selected'
      )
    }
  )

  it.each([false, true])(
    'stays on the month of a day that starts at 01:00, withTime: %s',
    (withTime) => {
      // Daylight saving time skips midnight on 24 April 2026 in Egypt
      vi.stubEnv('TZ', 'Africa/Cairo')
      expect(new Date(2026, 3, 24).getHours()).toBe(1)

      const { container } = render(<MultiCalendar withTime={withTime} />)
      for (let i = 0; i < 3; i++) goToNextMonth(container)
      clickDay(container, '2026-4-24')
      expect(getMonth(container)).toBe('2026-4')
    }
  )

  it('stays on the month of the end of a range', () => {
    const { container } = render(
      <RangeCalendar from={new Date(2026, 11, 10)} to={null} />
    )
    goToNextMonth(container)
    clickDay(container, '2027-1-12')

    expect(getMonth(container)).toBe('2027-1')
    expect(container.querySelector('[id^="day-2027-1-12-"]')).toHaveClass(
      'calendar-day-range-end'
    )
  })

  it('keeps both months when a range starts in the second one', () => {
    const { container } = render(
      <RangeCalendar
        from={new Date(2026, 11, 10)}
        to={new Date(2026, 11, 12)}
        numberOfMonths={2}
      />
    )
    clickDay(container, '2027-1-20')
    expect(getMonth(container)).toBe('2026-12')
  })

  it('keeps the times of a range', () => {
    const { container } = render(
      <RangeCalendar
        from={new Date(2026, 0, 5, 9)}
        to={new Date(2026, 0, 8, 17)}
        withTime
      />
    )
    clickDay(container, '2026-1-12')
    clickDay(container, '2026-1-15')
    expect(getTimes(container)).toEqual(['9', '17'])
  })

  it('keeps both months when a single date is in the second one', () => {
    const { container } = render(<SingleCalendar />)
    clickDay(container, '2027-1-20')
    expect(getMonth(container)).toBe('2026-12')
  })

  it('keeps both months when a week is in the second one', () => {
    const { container } = render(<WeekCalendar />)
    clickDay(container, '2027-1-20')
    expect(getMonth(container)).toBe('2026-12')
    expect(container.querySelector('[id^="day-2027-1-17-"]')).toHaveClass(
      'calendar-day-range-start'
    )
  })

  describe('a range with time on a day that starts at 01:00', () => {
    // Midnight does not exist on 24 April 2026 in Egypt, so 00:00 comes back as
    // 01:00
    const renderRange = (endHour: number) => {
      vi.stubEnv('TZ', 'Africa/Cairo')
      return render(
        <RangeCalendar
          from={new Date(2026, 2, 10)}
          to={new Date(2026, 2, 12, endHour)}
          withTime
        />
      )
    }

    it('stays on the month when the range ends there', () => {
      const { container } = renderRange(0)
      clickDay(container, '2026-3-10')
      goToNextMonth(container)
      clickDay(container, '2026-4-24')

      expect(getMonth(container)).toBe('2026-4')
      expect(getTimes(container)).toEqual(['0', '1'])
    })

    it('keeps the end time when the range starts there', () => {
      const { container } = renderRange(17)
      goToNextMonth(container)
      clickDay(container, '2026-4-24')
      clickDay(container, '2026-4-28')

      expect(getTimes(container)).toEqual(['1', '17'])
    })
  })

  it('still goes to the month of another value from the parent', () => {
    const { container, getByTestId } = render(
      <RangeCalendar from={new Date(2026, 11, 10)} to={null} />
    )
    clickDay(container, '2026-12-12')
    fireEvent.click(getByTestId('set'))
    expect(getMonth(container)).toBe('2027-5')
  })
})
