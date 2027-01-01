/** The buttons of presetRanges. The expected ranges come from a calendar. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'

const all = {
  yesterday: true,
  last7days: true,
  last30days: true,
  thisMonth: true,
  lastMonth: true
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
})
afterEach(() => {
  vi.useRealTimers()
})

const toText = (day: { year: number; month: number; day: number }) =>
  `${day.year}/${day.month}/${day.day}`

describe.each([
  [
    'January 15, 2026',
    new Date(2026, 0, 15, 12),
    'gregorian',
    {
      Yesterday: ['2026/1/14', '2026/1/14'],
      'Last 7 days': ['2026/1/9', '2026/1/15'],
      'Last 30 days': ['2025/12/17', '2026/1/15'],
      'This month': ['2026/1/1', '2026/1/31'],
      'Last month': ['2025/12/1', '2025/12/31']
    }
  ],
  [
    // March 31 minus one month has no such day in February
    'March 31, 2024',
    new Date(2024, 2, 31, 12),
    'gregorian',
    {
      Yesterday: ['2024/3/30', '2024/3/30'],
      'Last 7 days': ['2024/3/25', '2024/3/31'],
      'Last 30 days': ['2024/3/2', '2024/3/31'],
      'This month': ['2024/3/1', '2024/3/31'],
      'Last month': ['2024/2/1', '2024/2/29']
    }
  ],
  [
    // 1403 is a leap year, so Esfand has 30 days
    '5 Farvardin 1404',
    new Date(2025, 2, 25, 12),
    'jalali',
    {
      Yesterday: ['1404/1/4', '1404/1/4'],
      'Last 7 days': ['1403/12/29', '1404/1/5'],
      'Last 30 days': ['1403/12/6', '1404/1/5'],
      'This month': ['1404/1/1', '1404/1/31'],
      'Last month': ['1403/12/1', '1403/12/30']
    }
  ]
] as const)('on %s', (_name, now, calendarSystem, ranges) => {
  it.each(Object.entries(ranges))('%s selects %o', (label, [from, to]) => {
    vi.setSystemTime(now)
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        locale='en'
        calendarSystem={calendarSystem}
        presetRanges={all}
        onChange={onChange}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: label }))
    expect(onChange).toHaveBeenCalledTimes(1)
    const [value] = onChange.mock.calls[0]
    expect([toText(value.from), toText(value.to)]).toEqual([from, to])
    expect(screen.getByRole('button', { name: label })).toHaveClass(
      'calendar-preset-btn-active'
    )
  })
})

describe('presetRanges', () => {
  const custom = [
    {
      label: 'Holidays',
      range: {
        from: { year: 2026, month: 12, day: 24 },
        to: { year: 2026, month: 12, day: 27 }
      }
    }
  ]
  const presets = () =>
    Array.from(
      document.querySelectorAll('.calendar-preset-btn'),
      ({ textContent }) => textContent
    )

  it('shows only the buttons that are on', () => {
    render(
      <DtCalendar
        type='range'
        presetRanges={{ yesterday: false, last7days: true, custom }}
      />
    )
    expect(presets()).toEqual(['Last 7 days', 'Holidays'])
  })

  it('selects and displays a custom range', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar type='range' presetRanges={{ custom }} onChange={onChange} />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Holidays' }))
    expect(onChange.mock.calls).toEqual([
      [
        custom[0].range,
        { from: new Date(2026, 11, 24), to: new Date(2026, 11, 27, 23, 59) },
        'From 2026/12/24 To 2026/12/27'
      ]
    ])
    expect(
      screen.getByRole('grid', { name: 'December 2026' })
    ).toBeInTheDocument()
  })

  it.each(['single', 'multi', 'week'] as const)(
    'does nothing for type %s',
    (type) => {
      render(<DtCalendar type={type} presetRanges={all} />)
      expect(presets()).toEqual([])
    }
  )

  it('uses customized labels', () => {
    render(
      <DtCalendar
        type='range'
        presetRanges={{ yesterday: true, last7days: true }}
        customization={{
          translations: { presetRanges: { yesterday: 'The day before' } }
        }}
      />
    )
    expect(presets()).toEqual(['The day before', 'Last 7 days'])
  })
})
