import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { TimeSelector } from '@/components/TimeSelector'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'
import { WheelTimePicker } from '@/addons'
import { enTranslations, faTranslations } from '@/utils/translations'
import type { Day } from '@/types'

const ITEM = 32
const day: Day = { year: 2026, month: 12, day: 9, hour: 12, minute: 0 }

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })

/** Scroll a wheel by a number of items, like a user, and let it stop */
const scrollBy = (wheel: HTMLElement, items: number) => {
  for (let i = 0; i < Math.abs(items); i++) {
    fireEvent.wheel(wheel, { deltaY: Math.sign(items) * ITEM })
  }
  wait(1500)
  // Time to turn back when the change is rejected
  wait(1500)
}

/** Text of the item in the center of a wheel that stopped */
const centerText = (wheel: HTMLElement) =>
  [...wheel.querySelectorAll<HTMLElement>('.time-wheel-face')].find(
    (face) => face.style.opacity === '1'
  )?.textContent

describe('Wheel time picker', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  const setup = (props: Partial<React.ComponentProps<typeof TimeSelector>>) => {
    const onTimeChange = vi.fn()
    render(
      <TimeSelector
        day={day}
        timeFormat='12'
        timePicker={WheelTimePicker}
        translations={enTranslations}
        onTimeChange={onTimeChange}
        {...props}
      />
    )
    return onTimeChange
  }

  it('shows the selected time in the center', () => {
    setup({})
    expect(centerText(screen.getByLabelText('Hour'))).toBe('12')
    expect(centerText(screen.getByLabelText('Minute'))).toBe('00')
    expect(centerText(screen.getByLabelText('AM/PM'))).toBe('PM')
  })

  it('wraps around from 12 to 1 and from 00 to 59', () => {
    const onTimeChange = setup({})
    scrollBy(screen.getByLabelText('Hour'), 1)
    expect(onTimeChange).toHaveBeenLastCalledWith(13, 0)
    scrollBy(screen.getByLabelText('Minute'), -1)
    expect(onTimeChange).toHaveBeenLastCalledWith(12, 59)
  })

  it('reports a scroll once, when the wheel stops', () => {
    const onTimeChange = setup({})
    const wheel = screen.getByLabelText('Hour')
    for (let i = 0; i < 3; i++) {
      fireEvent.wheel(wheel, { deltaY: ITEM })
      wait(16)
    }
    expect(onTimeChange).not.toHaveBeenCalled()
    wait(1500)
    expect(onTimeChange).toHaveBeenCalledTimes(1)
    expect(onTimeChange).toHaveBeenCalledWith(15, 0)
  })

  it('moves back when the change is not accepted', () => {
    setup({})
    const wheel = screen.getByLabelText('Hour')
    scrollBy(wheel, 2)
    expect(centerText(wheel)).toBe('12')
  })

  it('selects without waiting for the tiny movements of a trackpad', () => {
    const onTimeChange = setup({})
    const wheel = screen.getByLabelText('AM/PM')
    fireEvent.wheel(wheel, { deltaY: -ITEM })
    for (let i = 0; i < 10; i++) {
      wait(16)
      fireEvent.wheel(wheel, { deltaY: -1 })
    }
    expect(onTimeChange).toHaveBeenCalledTimes(1)
    expect(onTimeChange).toHaveBeenCalledWith(0, 0)
  })

  it('adds up slow scrolling', () => {
    const onTimeChange = setup({})
    const wheel = screen.getByLabelText('AM/PM')
    for (let i = 0; i < 12; i++) {
      fireEvent.wheel(wheel, { deltaY: -2 })
      wait(40)
    }
    wait(1500)
    expect(onTimeChange).toHaveBeenCalledTimes(1)
    expect(onTimeChange).toHaveBeenCalledWith(0, 0)
  })

  it('supports the keyboard', () => {
    const onTimeChange = setup({})
    fireEvent.keyDown(screen.getByLabelText('Minute'), { key: 'ArrowUp' })
    expect(onTimeChange).toHaveBeenLastCalledWith(12, 1)
    fireEvent.keyDown(screen.getByLabelText('AM/PM'), { key: 'ArrowDown' })
    expect(onTimeChange).toHaveBeenLastCalledWith(0, 0)
  })

  it('ignores input when disabled', () => {
    const onTimeChange = setup({ day: null, disabled: true })
    const wheel = screen.getByLabelText('Hour')
    expect(wheel).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(wheel, { key: 'ArrowUp' })
    expect(onTimeChange).not.toHaveBeenCalled()
  })

  it('shows dropdowns without a time picker', () => {
    setup({ timePicker: undefined })
    expect(screen.getAllByRole('combobox')).toHaveLength(3)
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  it('accepts another time picker', () => {
    const onTimeChange = setup({
      timeFormat: '24',
      timePicker: ({ columns }) => (
        <button onClick={() => columns[1].onChange(45)}>
          {columns.map(({ value }) => value).join(':')}
        </button>
      )
    })
    fireEvent.click(screen.getByText('12:0'))
    expect(onTimeChange).toHaveBeenCalledWith(12, 45)
  })

  describe('two changes before the next render', () => {
    const lastTime = (onChange: ReturnType<typeof vi.fn>) => {
      const { hour, minute } = onChange.mock.lastCall![0] as Day
      return { hour, minute }
    }
    const setupCalendar = (
      props: Pick<
        React.ComponentProps<typeof DtCalendar>,
        'timePicker' | 'dateFormat'
      >
    ) => {
      const onChange = vi.fn()
      render(
        <DtCalendar
          withTime
          initValue={{ ...day, hour: 14, minute: 30 }}
          dateFormat='YYYY-MM-DD hh:mm A'
          onChange={onChange}
          {...props}
        />
      )
      return onChange
    }

    it('keeps the hour and the minute of a custom time picker', () => {
      const onChange = setupCalendar({
        dateFormat: 'YYYY-MM-DD HH:mm',
        timePicker: ({ columns }) => (
          <button
            onClick={() => {
              columns[0].onChange(9)
              columns[1].onChange(45)
            }}
          >
            set
          </button>
        )
      })
      fireEvent.click(screen.getByText('set'))
      expect(lastTime(onChange)).toEqual({ hour: 9, minute: 45 })
    })

    it.each([
      [[0, 1, 2], { hour: 0, minute: 45 }],
      [[2, 1, 0], { hour: 0, minute: 45 }]
    ])('keeps AM/PM too, in the order %j', (order, expected) => {
      const values = [12, 45, 0]
      const onChange = setupCalendar({
        timePicker: ({ columns }) => (
          <button
            onClick={() =>
              order.forEach((index) => columns[index].onChange(values[index]))
            }
          >
            set
          </button>
        )
      })
      fireEvent.click(screen.getByText('set'))
      expect(lastTime(onChange)).toEqual(expected)
    })

    it('keeps both wheels when they stop at the same time', () => {
      const onChange = setupCalendar({ timePicker: WheelTimePicker })
      fireEvent.wheel(screen.getByLabelText('Hour'), { deltaY: ITEM })
      fireEvent.wheel(screen.getByLabelText('Minute'), { deltaY: ITEM })
      wait(1500)
      expect(lastTime(onChange)).toEqual({ hour: 15, minute: 31 })
    })

    it('sets the whole time with onTimeChange, in 24 hours', () => {
      const onChange = setupCalendar({
        timePicker: ({ hour, minute, onTimeChange }) => (
          <button onClick={() => onTimeChange(21, 5)}>
            {hour}:{minute}
          </button>
        )
      })
      fireEvent.click(screen.getByText('14:30'))
      expect(lastTime(onChange)).toEqual({ hour: 21, minute: 5 })
      expect(screen.getByText('21:5')).toBeInTheDocument()
    })
  })

  it('uses Persian numerals', () => {
    setup({ translations: faTranslations })
    expect(centerText(screen.getByLabelText(faTranslations.labels.hour!))).toBe(
      '۱۲'
    )
  })

  it('updates the value of a calendar, and limits the end of a range', () => {
    const onChange = vi.fn()
    render(
      <DtCalendar
        type='range'
        withTime
        timePicker={WheelTimePicker}
        onChange={onChange}
        initValue={{ from: { ...day, hour: 10 }, to: { ...day, hour: 11 } }}
      />
    )
    const [, end] = screen.getAllByLabelText('Hour')
    scrollBy(end, -3)
    expect(onChange.mock.lastCall![0].to).toMatchObject({ hour: 10, minute: 0 })
    expect(centerText(end)).toBe('10')
  })

  it('goes to the first and last value while it is scrolling', () => {
    const onTimeChange = setup({ day: { ...day, minute: 30 } })
    const wheel = screen.getByLabelText('Minute')
    const scroll = () => {
      for (let i = 0; i < 3; i++) fireEvent.wheel(wheel, { deltaY: ITEM })
    }
    scroll()
    fireEvent.keyDown(wheel, { key: 'Home' })
    expect(onTimeChange).toHaveBeenLastCalledWith(12, 0)
    scroll()
    fireEvent.keyDown(wheel, { key: 'End' })
    expect(onTimeChange).toHaveBeenLastCalledWith(12, 59)
  })

  it('stops dragging when it gets disabled', () => {
    const onTimeChange = vi.fn()
    const props = {
      timeFormat: '24' as const,
      timePicker: WheelTimePicker,
      translations: enTranslations,
      onTimeChange,
      day
    }
    const { rerender } = render(<TimeSelector {...props} />)
    const wheel = screen.getByLabelText('Hour')
    fireEvent.pointerDown(wheel, { pointerId: 1, button: 0, clientY: 100 })
    fireEvent.pointerMove(wheel, { pointerId: 1, clientY: 20 })
    rerender(<TimeSelector {...props} disabled />)
    fireEvent.pointerUp(wheel, { pointerId: 1, clientY: 20 })
    wait(1500)
    expect(onTimeChange).not.toHaveBeenCalled()
    expect(centerText(wheel)).toBe('12')
  })

  describe('in a picker that closes right after scrolling', () => {
    const openAndScroll = () => {
      const onChange = vi.fn()
      render(
        <DtPicker
          withTime
          clearBtn
          timePicker={WheelTimePicker}
          initValue={day}
          onChange={onChange}
        />
      )
      fireEvent.click(screen.getByRole('textbox'))
      wait(200)
      fireEvent.wheel(screen.getByLabelText('Hour'), { deltaY: ITEM })
      return onChange
    }

    it('keeps the change', () => {
      const onChange = openAndScroll()
      fireEvent.keyDown(document, { key: 'Escape' })
      wait(500)
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(onChange.mock.lastCall![0]).toMatchObject({ day: 9, hour: 13 })
    })

    it('does not bring back a cleared date', () => {
      const onChange = openAndScroll()
      fireEvent.click(document.querySelector('.calendar-picker-clear')!)
      wait(500)
      expect(onChange.mock.lastCall![0]).toBeNull()
      expect(screen.getByRole('textbox')).toHaveValue('')
    })
  })
})
