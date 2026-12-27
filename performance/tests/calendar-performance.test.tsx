import { afterAll, describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DtCalendar } from '@/components/DtCalendar'
import { DtPicker } from '@/components/DtPicker'

const WARMUPS = 5
const SAMPLES = 30

const performanceMetrics: Record<string, number> = {}

/**
 * Run an action many times and store the median. Testing Library wraps render
 * and fireEvent in act(), so React is done when the action returns.
 * `before` and `after` are not timed.
 */
const measure = (
  metricName: string,
  action: () => void,
  { before, after }: { before?: () => void; after?: () => void } = {}
): number => {
  const times: number[] = []

  for (let i = 0; i < WARMUPS + SAMPLES; i++) {
    before?.()
    const startTime = performance.now()
    action()
    const time = performance.now() - startTime
    after?.()
    if (i >= WARMUPS) times.push(time)
  }

  times.sort((a, b) => a - b)
  const middle = SAMPLES / 2
  const median = (times[middle - 1] + times[middle]) / 2

  performanceMetrics[metricName] = median
  return median
}

/** Every sample mounts into an empty page. */
const measureRender = (
  metricName: string,
  component: React.ReactElement
): number => {
  let unmount = () => {}
  return measure(
    metricName,
    () => {
      unmount = render(component).unmount
    },
    { after: () => unmount() }
  )
}

// The limits below only catch extreme problems. CI compares with main.
describe('Performance Benchmarks', () => {
  describe('DtCalendar Component', () => {
    it('should render 1 month quickly', () => {
      const time = measureRender(
        'DtCalendar (1 month)',
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          onChange={() => {}}
        />
      )
      expect(time).toBeLessThan(100)
    })

    it('should render 3 months quickly', () => {
      const time = measureRender(
        'DtCalendar (3 months)',
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          numberOfMonths={3}
          onChange={() => {}}
        />
      )
      expect(time).toBeLessThan(200)
    })

    it('should re-render quickly when props are unchanged', () => {
      // A new element each time. React skips the render for the same element.
      const calendar = () => (
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          initValue={null}
          onChange={() => {}}
        />
      )
      const { rerender } = render(calendar())
      const time = measure('Re-render (unchanged props)', () =>
        rerender(calendar())
      )
      expect(time).toBeLessThan(25)
    })

    it('should navigate months quickly', () => {
      render(
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          onChange={() => {}}
        />
      )
      const nextButton = screen.getByTitle('next')
      const time = measure('Month Navigation', () => {
        fireEvent.click(nextButton)
      })
      expect(time).toBeLessThan(75)
    })

    it('should navigate quickly with 2 months', () => {
      render(
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          numberOfMonths={2}
          onChange={() => {}}
        />
      )
      const nextButton = screen.getByTitle('next')
      const time = measure('Month Navigation (2 months)', () => {
        fireEvent.click(nextButton)
      })
      expect(time).toBeLessThan(100)
    })
  })

  describe('DtPicker Component', () => {
    const picker = (
      <DtPicker type='single' calendarSystem='gregorian' onChange={() => {}} />
    )

    it('should render the picker quickly', () => {
      expect(measureRender('DtPicker Render', picker)).toBeLessThan(150)
    })

    it('should open the modal quickly', () => {
      let unmount = () => {}
      let trigger: HTMLElement
      const time = measure(
        'DtPicker Modal Open',
        () => {
          fireEvent.click(trigger)
        },
        {
          // A click on an open picker closes it, so start with a closed one
          before: () => {
            unmount = render(picker).unmount
            trigger = screen.getByRole('button')
          },
          after: () => {
            // Not by role, because these tests also run on older code from main
            expect(
              document.querySelector('.calendar-picker-modal')
            ).toBeInTheDocument()
            unmount()
          }
        }
      )
      expect(time).toBeLessThan(100)
    })
  })

  describe('TimeSelector Performance', () => {
    it('should not recreate arrays on re-renders', () => {
      const calendar = () => (
        <DtCalendar
          type='single'
          calendarSystem='gregorian'
          withTime
          onChange={() => {}}
        />
      )
      const { rerender } = render(calendar())

      const arrayFromSpy = vi.spyOn(Array, 'from')
      rerender(calendar())
      const arrayFromCalls = arrayFromSpy.mock.calls.length
      arrayFromSpy.mockRestore()

      performanceMetrics['Array.from Calls (Re-render)'] = arrayFromCalls
      expect(arrayFromCalls).toBeLessThan(10)
    })
  })

  // extract-performance-metrics.js reads this line
  afterAll(() => {
    console.log(
      'Performance metrics collected:',
      JSON.stringify(performanceMetrics, null, 2)
    )
  })
})
