import { renderHook } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { useEscapeKey } from '@/hooks/useEscapeKey'

describe('useEscapeKey', () => {
  it('calls onClose when Escape key is pressed and isOpen is true', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeKey(true, onClose))

    const event = new KeyboardEvent('keydown', { key: 'Escape' })
    document.dispatchEvent(event)

    expect(onClose).toHaveBeenCalled()
  })

  it('does not call onClose when Escape key is pressed but isOpen is false', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeKey(false, onClose))

    const event = new KeyboardEvent('keydown', { key: 'Escape' })
    document.dispatchEvent(event)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps Escape from a dialog around the picker only while it is open', () => {
    const dialogListener = vi.fn()
    document.addEventListener('keydown', dialogListener, true)
    const press = () => {
      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true
      })
      document.body.dispatchEvent(event)
      return event
    }
    const { rerender } = renderHook(
      ({ isOpen }) => useEscapeKey(isOpen, () => {}),
      { initialProps: { isOpen: true } }
    )

    // Native dialogs stay open when the default is prevented
    expect(press().defaultPrevented).toBe(true)
    expect(dialogListener).not.toHaveBeenCalled()

    rerender({ isOpen: false })
    expect(press().defaultPrevented).toBe(false)
    expect(dialogListener).toHaveBeenCalledTimes(1)
    document.removeEventListener('keydown', dialogListener, true)
  })

  it('does not call onClose when other keys are pressed', () => {
    const onClose = vi.fn()
    renderHook(() => useEscapeKey(true, onClose))

    const event = new KeyboardEvent('keydown', { key: 'Enter' })
    document.dispatchEvent(event)

    expect(onClose).not.toHaveBeenCalled()
  })
})
