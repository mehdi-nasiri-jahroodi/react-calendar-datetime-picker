import { beforeAll, describe, it, expect } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DtPicker } from '../../../src/components/DtPicker'
import { getToday } from '../../../src/utils/date-conversion'

beforeAll(() => {
  Element.prototype.scrollTo = () => {}
})

const query = (selector: string) => document.querySelector(selector)
const click = (selector: string) => fireEvent.click(query(selector)!)
const close = () => fireEvent.keyDown(document, { key: 'Escape' })
const byClick = () => fireEvent.click(screen.getByRole('textbox'))
const byKey = () =>
  fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter' })

describe('opening the picker again', () => {
  const december9 = { year: 2026, month: 12, day: 9 }

  it.each([
    ['click', byClick],
    ['Enter', byKey]
  ])('shows and focuses the selected day with %s', async (_name, open) => {
    render(<DtPicker initValue={december9} />)
    open()
    click('.calendar-nav-next')
    click('.calendar-year-btn')
    close()
    open()
    const day = query('[id^="day-2026-12-9-"]')
    expect(day).toHaveClass('calendar-day-selected')
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(day).toHaveFocus()
  })

  it('shows today without a selection', () => {
    render(<DtPicker />)
    byClick()
    for (let i = 0; i < 3; i++) click('.calendar-nav-next')
    close()
    byClick()
    const { year, month, day } = getToday('gregorian')
    expect(query(`[id^="day-${year}-${month}-${day}-"]`)).toBeInTheDocument()
  })

  it('keeps the months when the selected day is one of them', () => {
    render(<DtPicker numberOfMonths={2} initValue={december9} />)
    byClick()
    click('.calendar-nav-prev')
    close()
    byClick()
    expect(query('[id^="day-2026-11-1-"]')).toBeInTheDocument()
    expect(query('[id^="day-2026-12-9-"]')).toBeInTheDocument()
  })
})

describe('name of the input', () => {
  it('comes from a label', () => {
    render(
      <>
        <label htmlFor='birthday'>Birthday</label>
        <DtPicker inputId='birthday' />
      </>
    )
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Birthday')
  })

  it('comes from a label with an empty placeholder', () => {
    render(
      <>
        <label htmlFor='arrival'>Arrival</label>
        <DtPicker inputId='arrival' placeholder='' />
      </>
    )
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Arrival')
  })

  it('has a fallback without a label and placeholder', () => {
    render(<DtPicker placeholder='' />)
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Select date')
  })
})
