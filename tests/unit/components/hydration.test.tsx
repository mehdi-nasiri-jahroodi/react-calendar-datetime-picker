import { type ReactElement } from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, fireEvent } from '@testing-library/react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { DtCalendar } from '../../../src'
import { dayId } from './calendar-helpers'

// The server renders at another time or in another timezone than the browser.
// React keeps the attributes of the server, so the calendar has to fix them.

describe('hydrating HTML with other days', () => {
  let container: HTMLElement
  let root: Root | undefined

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    // React warns about the different attributes, which is expected
    vi.spyOn(console, 'error').mockImplementation(() => {})
    container = document.createElement('div')
    document.body.append(container)
  })

  afterEach(() => {
    act(() => root?.unmount())
    container.remove()
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  const hydrate = async (
    app: () => ReactElement,
    server: () => void,
    browser: () => void
  ) => {
    server()
    container.innerHTML = renderToString(app())
    browser()
    await act(async () => {
      root = hydrateRoot(container, app())
    })
  }
  const builtAndOpened = (app: () => ReactElement) =>
    hydrate(
      app,
      () => vi.setSystemTime(new Date(2026, 11, 10, 12)),
      () => vi.setSystemTime(new Date(2026, 11, 15, 12))
    )
  const cell = (day: number) =>
    container.querySelector<HTMLButtonElement>(`[id^="day-2026-12-${day}-"]`)!
  const getSelected = () =>
    [...container.querySelectorAll('.calendar-day-selected')].map(dayId)

  it('enables the days until the current maxDate', async () => {
    await builtAndOpened(() => (
      <DtCalendar constraints={{ maxDate: new Date() }} />
    ))
    expect(cell(15)).toBeEnabled()
    expect(cell(15)).not.toHaveClass('calendar-day-disabled')
    expect(cell(16)).toBeDisabled()
    fireEvent.click(cell(15))
    expect(getSelected()).toEqual(['day-2026-12-15'])
  })

  it('disables the days before the current minDate', async () => {
    await builtAndOpened(() => (
      <DtCalendar constraints={{ minDate: new Date() }} />
    ))
    expect(cell(14)).toBeDisabled()
    expect(cell(15)).toBeEnabled()
  })

  it('enables the preset ranges that are allowed now', async () => {
    const custom = {
      label: 'Trip',
      range: {
        from: { year: 2026, month: 12, day: 12 },
        to: { year: 2026, month: 12, day: 13 }
      }
    }
    await builtAndOpened(() => (
      <DtCalendar
        type='range'
        presetRanges={{ custom: [custom] }}
        constraints={{ maxDate: new Date() }}
      />
    ))
    expect(container.querySelector('.calendar-preset-btn')).toBeEnabled()
  })

  it('selects the day and time in the timezone of the browser', async () => {
    await hydrate(
      () => <DtCalendar withTime initValue='2026-12-15T23:00:00Z' />,
      () => vi.stubEnv('TZ', 'UTC'),
      () => vi.stubEnv('TZ', 'Asia/Tokyo')
    )
    expect(getSelected()).toEqual(['day-2026-12-16'])
    expect(
      container.querySelector<HTMLSelectElement>('.time-selector-hour')
    ).toHaveValue('8')

    fireEvent.click(cell(20))
    expect(getSelected()).toEqual(['day-2026-12-20'])
  })
})
