import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { DtPicker } from '../../../src'

const rect = (top: number, left: number, width: number, height: number) =>
  new DOMRect(left, top, width, height)

// jsdom has no layout, so give the elements of the picker a size
let inputTop: number
let modalHeight: number
let origin: { top: number; left: number }
let resizeModal: () => void
const disconnect = vi.fn()

beforeEach(() => {
  inputTop = 100
  modalHeight = 300
  origin = { top: 0, left: 0 }
  vi.stubGlobal('innerHeight', 800)
  vi.stubGlobal('innerWidth', 1000)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resizeModal = () => act(callback)
      }
      observe() {}
      disconnect = disconnect
    }
  )
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      if (this.matches('input')) return rect(inputTop, 50, 200, 40)
      if (this.matches('[role=dialog]')) return rect(0, 0, 308, modalHeight)
      // Other elements at the start of the containing block
      return rect(origin.top, origin.left, 0, 0)
    }
  )
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  disconnect.mockClear()
})

const open = async () => {
  const view = render(<DtPicker />)
  fireEvent.click(screen.getByRole('textbox'))
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
  return view
}
const getPosition = () => {
  const { top, left } = screen.getByRole('dialog').style
  return { top, left }
}

describe('position of the picker', () => {
  it('opens below the input inside a transformed element', async () => {
    origin = { top: 60, left: 30 }
    await open()
    // 100 + 40 + 4 - 60, and 50 - 30
    expect(getPosition()).toEqual({ top: '84px', left: '20px' })
  })

  it('leaves no measuring element behind', async () => {
    const { container } = await open()
    expect(container.querySelector('.calendar-picker')?.children).toHaveLength(
      2
    )
  })

  it('stays above the input when the calendar grows', async () => {
    inputTop = 700
    await open()
    expect(getPosition().top).toBe('396px')
    modalHeight = 346
    resizeModal()
    expect(getPosition().top).toBe('350px')
  })

  it('stays on its side when the calendar shrinks', async () => {
    inputTop = 500
    await open()
    expect(getPosition().top).toBe('196px')
    // Fits below now, but jumping over the input would be confusing
    modalHeight = 200
    resizeModal()
    expect(getPosition().top).toBe('296px')
  })

  it('chooses the side again when it is opened again', async () => {
    inputTop = 500
    await open()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(disconnect).toHaveBeenCalled()
    modalHeight = 200
    fireEvent.click(screen.getByRole('textbox'))
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 30)))
    expect(getPosition().top).toBe('544px')
  })
})

describe('dark input', () => {
  const getTheme = () =>
    screen.getByRole('textbox').parentElement?.getAttribute('data-theme')

  it('follows the dark prop', () => {
    const { rerender } = render(<DtPicker dark />)
    expect(getTheme()).toBe('dark')
    rerender(<DtPicker />)
    expect(getTheme()).toBe(null)
  })
})
