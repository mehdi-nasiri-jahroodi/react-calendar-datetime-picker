import { describe, it, expect, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { useLayoutEffect, useRef } from 'react'
import { DtCalendar, DtPicker } from '../../../src'

// December 2026 also shows 29 and 30 November, and 1 and 2 January

const day = (year: number, month: number, day: number) => ({ year, month, day })
const cell = (id: string) =>
  document.querySelector<HTMLButtonElement>(`[id^="day-${id}-"]`)!
const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
const press = async (key: string) => {
  fireEvent.keyDown(document.activeElement!, { key })
  await wait()
}
/** Browsers focus a clicked button */
const click = async (id: string) => {
  cell(id).focus()
  fireEvent.click(cell(id))
  await wait()
}

describe('clicking a day of another month', () => {
  describe('in a range', () => {
    const december = { from: day(2026, 12, 9), to: day(2026, 12, 10) }

    it('selects the clicked day again with Enter', async () => {
      const onChange = vi.fn()
      render(
        <DtCalendar type='range' initValue={december} onChange={onChange} />
      )
      await click('2027-1-1')
      await press('Enter')
      expect(onChange.mock.lastCall![0]).toEqual({
        from: day(2027, 1, 1),
        to: day(2027, 1, 1)
      })
    })

    it('continues with the arrow keys', async () => {
      render(<DtCalendar type='range' initValue={december} />)
      await click('2027-1-1')
      await press('ArrowRight')
      expect(cell('2027-1-2')).toHaveFocus()
    })

    it('continues from an end that is before the start', async () => {
      const onChange = vi.fn()
      render(
        <DtCalendar
          type='range'
          initValue={{ from: day(2026, 12, 9), to: null }}
          onChange={onChange}
        />
      )
      await click('2026-11-30')
      await press('Enter')
      expect(onChange.mock.lastCall![0]).toEqual({
        from: day(2026, 11, 30),
        to: null
      })
      // Enter displayed November, which removed the focused button
      expect(cell('2026-11-30')).toHaveFocus()
    })
  })

  it('keeps the focus on the day in its own month', async () => {
    render(<DtCalendar initValue={day(2026, 12, 9)} />)
    await click('2027-1-1')
    expect(cell('2027-1-1')).toHaveFocus()
    await press('ArrowRight')
    expect(cell('2027-1-2')).toHaveFocus()
  })

  it('keeps the focus in an open picker', async () => {
    render(<DtPicker withTime initValue={day(2026, 12, 9)} />)
    fireEvent.click(document.querySelector('.calendar-picker-input')!)
    await wait()
    await click('2027-1-1')
    expect(cell('2027-1-1')).toHaveFocus()
  })

  it('keeps the focus when the parent renders right before the click', async () => {
    const Host = ({ tick }: { tick: number }) => {
      // Simulate a click arriving after a parent render committed, before its
      // passive effects have run
      useLayoutEffect(() => {
        if (tick === 1) {
          cell('2027-1-1').focus()
          cell('2027-1-1').click()
        }
      }, [tick])
      return (
        <DtCalendar
          initValue={day(2026, 12, 9)}
          customization={{ classes: { days: `tick-${tick}` } }}
        />
      )
    }
    const { rerender } = render(<Host tick={0} />)
    rerender(<Host tick={1} />)
    await wait()
    expect(cell('2027-1-1')).toHaveFocus()
  })

  it('leaves the focus where onChange moved it', async () => {
    const Form = () => {
      const nextField = useRef<HTMLInputElement>(null)
      return (
        <>
          <DtCalendar
            initValue={day(2026, 12, 9)}
            onChange={() => nextField.current!.focus()}
          />
          <input ref={nextField} data-testid='next' />
        </>
      )
    }
    const { getByTestId } = render(<Form />)
    await click('2027-1-1')
    expect(getByTestId('next')).toHaveFocus()
  })
})

describe('a later month change takes no focus', () => {
  const leaveCalendar = () =>
    act(() => (document.activeElement as HTMLElement).blur())

  it('when the parent sets a date and the clicked day is at the edge', async () => {
    const { rerender } = render(<DtCalendar initValue={day(2026, 12, 9)} />)
    await click('2026-12-31')
    leaveCalendar()
    rerender(<DtCalendar initValue={day(2027, 1, 5)} />)
    await wait()
    expect(cell('2026-12-31')).toBeInTheDocument()
    expect(document.body).toHaveFocus()
  })

  it('when the parent sets a range in the month of the clicked end', async () => {
    const { rerender } = render(
      <DtCalendar
        type='range'
        initValue={{ from: day(2026, 12, 9), to: null }}
      />
    )
    await click('2027-1-1')
    leaveCalendar()
    rerender(
      <DtCalendar
        type='range'
        initValue={{ from: day(2027, 1, 20), to: day(2027, 1, 22) }}
      />
    )
    await wait()
    expect(cell('2027-1-1')).toBeInTheDocument()
    expect(document.body).toHaveFocus()
  })

  it('when the next button does not get the focus, as in Safari', async () => {
    render(<DtCalendar initValue={day(2026, 12, 9)} />)
    await click('2026-12-31')
    leaveCalendar()
    fireEvent.click(document.querySelector('.calendar-nav-next')!)
    await wait()
    expect(document.body).toHaveFocus()
  })
})

describe('Ctrl and an arrow key', () => {
  it.each([
    ['gregorian', 'ArrowRight', '2026-6', '2026-7'],
    ['gregorian', 'ArrowLeft', '2026-6', '2026-5'],
    ['jalali', 'ArrowLeft', '1405-6', '1405-7'],
    ['jalali', 'ArrowRight', '1405-6', '1405-5']
  ] as const)('%s: %s goes from %s to %s', (system, key, from, to) => {
    const [year, month] = from.split('-').map(Number)
    const { container } = render(
      <DtCalendar calendarSystem={system} initValue={day(year, month, 15)} />
    )
    fireEvent.keyDown(cell(`${from}-15`), { key, ctrlKey: true })
    expect(
      container.querySelector<HTMLElement>('[data-month]')!.dataset.month
    ).toBe(to)
  })

  it('keeps focus after picking a day of another month in a range', async () => {
    const { container } = render(
      <DtCalendar
        type='range'
        initValue={{ from: day(2026, 12, 9), to: null }}
      />
    )
    await click('2027-1-1')
    fireEvent.keyDown(document.activeElement!, {
      key: 'ArrowRight',
      ctrlKey: true
    })
    await wait()
    expect(
      container.querySelector<HTMLElement>('[data-month]')!.dataset.month
    ).toBe('2027-1')
    expect(cell('2027-1-1')).toHaveFocus()
    await press('ArrowRight')
    expect(cell('2027-1-2')).toHaveFocus()
  })

  it('keeps focus after picking a day of another month in week and multi modes', async () => {
    const cases = [
      {
        type: 'week' as const,
        initValue: { from: day(2026, 12, 6), to: day(2026, 12, 12) }
      },
      {
        type: 'multi' as const,
        initValue: [day(2026, 12, 9)]
      }
    ]
    for (const { type, initValue } of cases) {
      const { container, unmount } = render(
        <DtCalendar type={type} initValue={initValue} />
      )
      await click('2027-1-1')
      fireEvent.keyDown(document.activeElement!, {
        key: 'ArrowRight',
        ctrlKey: true
      })
      await wait()
      expect(
        container.querySelector<HTMLElement>('[data-month]')!.dataset.month
      ).toBe('2027-1')
      expect(cell('2027-1-1')).toHaveFocus()
      unmount()
    }
  })

  it('does not take focus from another input after Ctrl + arrow when the focused day stays visible', async () => {
    const { rerender, getByTestId } = render(
      <>
        <DtCalendar numberOfMonths={2} initValue={day(2026, 2, 9)} />
        <input data-testid='other' />
      </>
    )
    await click('2026-3-2')
    fireEvent.keyDown(document.activeElement!, {
      key: 'ArrowRight',
      ctrlKey: true
    })
    await wait()

    const other = getByTestId('other') as HTMLInputElement
    act(() => other.focus())
    expect(other).toHaveFocus()

    rerender(
      <>
        <DtCalendar numberOfMonths={2} initValue={day(2026, 3, 20)} />
        <input data-testid='other' />
      </>
    )
    await wait()
    expect(other).toHaveFocus()
  })
})
