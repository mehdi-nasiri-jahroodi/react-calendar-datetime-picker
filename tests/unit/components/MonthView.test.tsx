/** The list of months, with the real calendar. */
import { describe, expect, it } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { button, mockToday, names, setup } from './calendar-helpers'

mockToday()

describe('the month view', () => {
  it('shows a month after it is picked', () => {
    setup()
    fireEvent.click(button('December'))
    expect(names('grid')).toEqual(['Select month'])
    expect(names('gridcell')).toHaveLength(12)
    expect(
      screen.getByRole('gridcell', { selected: true })
    ).toHaveAccessibleName('December')

    fireEvent.click(screen.getByRole('gridcell', { name: 'March' }))
    expect(names('grid')).toEqual(['March 2026'])
  })

  it('goes back to the days, or on to the years', () => {
    setup()
    fireEvent.click(button('December'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['December 2026'])

    fireEvent.click(button('December'))
    fireEvent.click(button('next'))
    expect(names('grid')).toEqual(['Select year'])
  })

  it('goes back to the days with the month name, or on to the years with the year', () => {
    setup()
    fireEvent.click(button('December'))
    fireEvent.click(button('December'))
    expect(names('grid')).toEqual(['December 2026'])

    fireEvent.click(button('December'))
    fireEvent.click(button('2026'))
    expect(names('grid')).toEqual(['Select year'])
  })

  it('numbers the Jalali months', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 1 }
    })
    fireEvent.click(button('آذر'))
    const months = screen.getAllByRole('gridcell')
    expect(months[0]).toHaveTextContent('۱. فروردین')
    expect(months[11]).toHaveTextContent('۱۲. اسفند')
    expect(document.querySelector('.calendar-core')).toHaveAttribute(
      'dir',
      'rtl'
    )
  })

  it('has a Persian name', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 9, day: 1 }
    })
    fireEvent.click(button('آذر'))
    expect(names('grid')).toEqual(['انتخاب ماه'])
  })

  it('shows the customized names of the months', () => {
    const months = [
      ...['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      ...['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    ]
    setup({ customization: { translations: { months } } })
    fireEvent.click(button('Dec'))
    expect(
      screen.getAllByRole('gridcell').map(({ textContent }) => textContent)
    ).toEqual(months.map((name, index) => `${index + 1}. ${name}`))
  })

  it('has the class of customization', () => {
    setup({ customization: { classes: { months: 'my-months' } } })
    fireEvent.click(button('December'))
    expect(screen.getByRole('grid', { name: 'Select month' })).toHaveClass(
      'my-months'
    )
  })
})
