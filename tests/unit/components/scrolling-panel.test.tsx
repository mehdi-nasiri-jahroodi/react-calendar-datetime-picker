import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtPicker } from '@/components/DtPicker'

const place = (element: Element, top: number, bottom: number) => {
  element.getBoundingClientRect = () => new DOMRect(0, top, 200, bottom - top)
}

/** Open a picker in a panel from 100 to 300, and move its input */
const openIn = (top: number) => {
  render(
    <>
      <div data-testid='panel'>
        <DtPicker />
      </div>
      <div data-testid='other' />
    </>
  )
  const input = screen.getByRole('textbox')
  fireEvent.click(input)
  place(screen.getByTestId('panel'), 100, 300)
  place(screen.getByTestId('other'), 100, 300)
  for (
    let element: Element = input;
    element !== screen.getByTestId('panel');
    element = element.parentElement!
  ) {
    place(element, top, top + 40)
  }
}

describe('a picker in a scrolling panel', () => {
  it.each([
    ['above', 50],
    ['below', 310]
  ])('closes when its input is scrolled %s the panel', (_side, top) => {
    openIn(top)
    fireEvent.scroll(screen.getByTestId('panel'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('stays open while a part of its input is visible', () => {
    openIn(80)
    fireEvent.scroll(screen.getByTestId('panel'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('stays open when something else scrolls', () => {
    openIn(50)
    fireEvent.scroll(screen.getByTestId('other'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
