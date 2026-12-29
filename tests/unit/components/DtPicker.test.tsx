import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtPicker } from '@/components/DtPicker'
import { de } from '@/locales'

const day = { year: 2023, month: 1, day: 15 }
const range = { from: day, to: { ...day, day: 20 } }

const input = () => screen.getByRole('textbox')
const dialog = () => screen.queryByRole('dialog')
const january = () => screen.queryByRole('grid', { name: 'January 2023' })

describe('DtPicker', () => {
  it('shows the placeholder in the empty input', () => {
    render(<DtPicker placeholder='Arrival' />)
    expect(screen.getByPlaceholderText('Arrival')).toHaveValue('')
  })

  it('is closed until the input is clicked', () => {
    render(<DtPicker initValue={day} />)
    expect(dialog()).not.toBeInTheDocument()
    expect(input()).toHaveAttribute('aria-expanded', 'false')

    fireEvent.click(input())
    expect(dialog()).toBeInTheDocument()
    expect(january()).toBeInTheDocument()
    expect(input()).toHaveAttribute('aria-expanded', 'true')
  })

  it('opens with the calendar button', () => {
    render(<DtPicker initValue={day} />)
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    expect(january()).toBeInTheDocument()
  })

  it('opens with Enter and closes with Escape', () => {
    render(<DtPicker initValue={day} />)
    fireEvent.keyDown(input(), { key: 'Enter' })
    expect(january()).toBeInTheDocument()
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' })
    expect(dialog()).not.toBeInTheDocument()
  })

  it('selects a day, shows it in the input and closes', () => {
    const onChange = vi.fn()
    render(<DtPicker initValue={day} onChange={onChange} />)
    expect(input()).toHaveValue('2023/01/15')

    fireEvent.click(input())
    fireEvent.click(screen.getByRole('gridcell', { name: '20 January 2023' }))
    expect(onChange.mock.calls).toEqual([
      [{ ...day, day: 20 }, new Date(2023, 0, 20), '2023/01/20']
    ])
    expect(input()).toHaveValue('2023/01/20')
    expect(dialog()).not.toBeInTheDocument()
  })

  it.each([
    ['English', 'en', 'From 2023/01/15 To 2023/01/20'],
    ['German', de, 'Von 2023/01/15 Bis 2023/01/20'],
    ['Persian', 'fa', 'از ۲۰۲۳/۰۱/۱۵ تا ۲۰۲۳/۰۱/۲۰']
  ] as const)('shows a range in %s in the input', (_name, locale, text) => {
    render(<DtPicker type='range' locale={locale} initValue={range} />)
    expect(input()).toHaveValue(text)
  })

  it('clears the date with the clear button', () => {
    const onChange = vi.fn()
    render(<DtPicker initValue={day} clearBtn onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
    expect(onChange.mock.calls).toEqual([[null, null, null]])
    expect(input()).toHaveValue('')
    // There is nothing left to clear
    expect(
      screen.queryByRole('button', { name: 'Clear' })
    ).not.toBeInTheDocument()
  })

  it('has no clear button by default', () => {
    render(<DtPicker initValue={day} />)
    expect(
      screen.queryByRole('button', { name: 'Clear' })
    ).not.toBeInTheDocument()
  })

  it('cannot be opened when disabled', () => {
    render(<DtPicker initValue={day} isDisabled />)
    expect(input()).toBeDisabled()
    fireEvent.click(input())
    fireEvent.keyDown(input(), { key: 'Enter' })
    fireEvent.click(screen.getByRole('button', { name: 'Open calendar' }))
    expect(dialog()).not.toBeInTheDocument()
  })

  describe('triggerElement', () => {
    it('replaces the input', () => {
      render(<DtPicker triggerElement={<span>Pick Date</span>} />)
      expect(screen.getByText('Pick Date')).toBeInTheDocument()
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Open calendar' })
      ).not.toBeInTheDocument()
    })

    it.each([
      ['button', <button data-testid='trigger'>Pick Date</button>],
      ['div', <div data-testid='trigger'>Pick Date</div>],
      ['input', <input data-testid='trigger' />]
    ])('opens the calendar with a %s', (_name, triggerElement) => {
      render(<DtPicker initValue={day} triggerElement={triggerElement} />)
      const wrapper = screen.getByTestId('trigger').parentElement
      expect(wrapper).toHaveAttribute('aria-haspopup', 'dialog')
      expect(wrapper).toHaveAttribute('aria-expanded', 'false')

      fireEvent.click(screen.getByTestId('trigger'))
      expect(january()).toBeInTheDocument()
      expect(wrapper).toHaveAttribute('aria-expanded', 'true')
    })

    it('keeps its own click handler', () => {
      const onClick = vi.fn()
      render(
        <DtPicker
          triggerElement={<button onClick={onClick}>Pick Date</button>}
        />
      )
      fireEvent.click(screen.getByText('Pick Date'))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(dialog()).toBeInTheDocument()
    })

    it('has triggerClass on the element around it', () => {
      render(
        <DtPicker
          triggerElement={<button>Pick Date</button>}
          triggerClass='my-trigger'
        />
      )
      expect(screen.getByText('Pick Date').parentElement).toHaveClass(
        'my-trigger'
      )
    })

    it.each([
      [false, 'pointer', '0'],
      [true, 'not-allowed', '-1']
    ])('with isDisabled %s', (isDisabled, cursor, tabIndex) => {
      render(
        <DtPicker
          isDisabled={isDisabled}
          triggerElement={<button>Pick Date</button>}
        />
      )
      const wrapper = screen.getByText('Pick Date').parentElement!
      expect(wrapper).toHaveStyle({ cursor })
      expect(wrapper).toHaveAttribute('tabindex', tabIndex)

      fireEvent.click(screen.getByText('Pick Date'))
      expect(!!dialog()).toBe(!isDisabled)
    })
  })
})
