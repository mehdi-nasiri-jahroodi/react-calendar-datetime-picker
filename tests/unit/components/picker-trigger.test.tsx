import { describe, it, expect, vi } from 'vitest'
import { act, render, fireEvent, screen } from '@testing-library/react'
import { DtPicker } from '../../../src'

const day = { year: 2026, month: 12, day: 9 }
const dialogs = () => document.querySelectorAll('[role=dialog]').length
// Clicks outside only count 150ms after opening
const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 200)))
const click = async (element: Element) => {
  fireEvent.mouseDown(element)
  fireEvent.click(element)
  await wait()
}

describe('custom trigger', () => {
  const trigger = <span>Pick a date</span>

  it('closes on the second click', async () => {
    render(<DtPicker triggerElement={trigger} />)
    const text = screen.getByText('Pick a date')
    await click(text)
    expect(dialogs()).toBe(1)
    await click(text)
    expect(dialogs()).toBe(0)
  })

  it.each(['Enter', ' '])('opens with key "%s"', (key) => {
    render(<DtPicker triggerElement={trigger} />)
    fireEvent.keyDown(screen.getByRole('button'), { key })
    expect(dialogs()).toBe(1)
  })

  it('leaves the keys of a button inside it alone', () => {
    render(<DtPicker triggerElement={<button>Inner</button>} />)
    const inner = screen.getByText('Inner')
    // The browser turns Enter into this click
    expect(fireEvent.keyDown(inner, { key: 'Enter' })).toBe(true)
    expect(dialogs()).toBe(0)
    fireEvent.click(inner)
    expect(dialogs()).toBe(1)
  })

  it('does nothing while disabled', () => {
    render(<DtPicker isDisabled triggerElement={trigger} />)
    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-disabled', 'true')
    fireEvent.keyDown(button, { key: 'Enter' })
    fireEvent.click(button)
    expect(dialogs()).toBe(0)
  })
})

it('opening a picker closes the other one', async () => {
  render(
    <>
      <DtPicker inputId='first' />
      <DtPicker inputId='second' />
    </>
  )
  await click(document.querySelector('#first')!)
  await click(document.querySelector('#second')!)
  expect(dialogs()).toBe(1)
})

it('the clear button does nothing while disabled', () => {
  const onChange = vi.fn()
  const props = { clearBtn: true, initValue: day, onChange }
  const { rerender } = render(<DtPicker {...props} isDisabled />)
  const clear = document.querySelector('.calendar-picker-clear')!
  expect(clear).toBeDisabled()
  fireEvent.click(clear)
  expect(onChange).not.toHaveBeenCalled()

  rerender(<DtPicker {...props} />)
  fireEvent.click(clear)
  expect(onChange).toHaveBeenLastCalledWith(null, null, null)
})
