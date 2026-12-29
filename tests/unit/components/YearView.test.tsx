/** The list of years, with the real calendar. */
import { describe, expect, it } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { button, cell, mockToday, names, setup } from './calendar-helpers'

mockToday()

describe('the year view', () => {
  it('shows the months after a year is picked, and keeps the month', () => {
    setup()
    fireEvent.click(button('2026'))
    expect(names('grid')).toEqual(['Select year'])
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('2026')

    fireEvent.click(screen.getByRole('gridcell', { name: '2020' }))
    expect(names('grid')).toEqual(['Select month'])
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('December')
    fireEvent.click(screen.getByRole('gridcell', { name: 'February' }))
    // A leap year
    expect(names('grid')).toEqual(['February 2020'])
    expect(cell(29, 2, 2020)).toBeInTheDocument()
  })

  it('goes back to the months', () => {
    setup()
    fireEvent.click(button('2026'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['Select month'])
  })

  it('goes back to the months with the month name', () => {
    setup()
    fireEvent.click(button('2026'))
    fireEvent.click(button('December'))
    expect(names('grid')).toEqual(['Select month'])
  })

  it('has no next button, and a year that is only text', () => {
    setup()
    fireEvent.click(button('2026'))
    expect(screen.queryByRole('button', { name: 'next' })).toBeNull()
    expect(screen.queryByRole('button', { name: '2026' })).toBeNull()
    expect(document.querySelector('.calendar-header')).toHaveTextContent('2026')
  })

  it('shows Jalali years in Persian', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 1 }
    })
    fireEvent.click(button('۱۴۰۵'))
    expect(names('grid')).toEqual(['انتخاب سال'])
    expect(document.querySelector('.calendar-core')).toHaveAttribute(
      'dir',
      'rtl'
    )
    fireEvent.click(screen.getByRole('gridcell', { name: '۱۴۰۳' }))
    fireEvent.click(screen.getByRole('gridcell', { name: 'اسفند' }))
    // A leap year
    expect(cell(30, 12, 1403)).toBeInTheDocument()
  })

  it.each([
    [undefined, 'calendar-years-grid'],
    ['grid', 'calendar-years-grid'],
    ['list', 'calendar-years-list']
  ] as const)('with yearListStyle %s has %s', (yearListStyle, className) => {
    setup({ yearListStyle })
    fireEvent.click(button('2026'))
    const { classList } = screen.getByRole('grid')
    expect(
      ['calendar-years-grid', 'calendar-years-list'].filter((name) =>
        classList.contains(name)
      )
    ).toEqual([className])
  })

  it('has the class of customization', () => {
    setup({ customization: { classes: { years: 'my-years' } } })
    fireEvent.click(button('2026'))
    expect(screen.getByRole('grid', { name: 'Select year' })).toHaveClass(
      'my-years'
    )
  })
})
