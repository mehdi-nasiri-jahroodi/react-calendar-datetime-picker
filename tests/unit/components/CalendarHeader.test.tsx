/** The header of the days, with the real calendar. */
import { describe, expect, it } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { button, mockToday, names, setup } from './calendar-helpers'

mockToday()

describe('the header', () => {
  it('goes to the month and year before and after', () => {
    setup()
    fireEvent.click(button('next'))
    expect(names('grid')).toEqual(['January 2027'])
    fireEvent.click(button('previous'))
    fireEvent.click(button('previous'))
    expect(names('grid')).toEqual(['November 2026'])
  })

  it('goes past the last month of a Jalali year', () => {
    setup({
      calendarSystem: 'jalali',
      initValue: { year: 1405, month: 12, day: 1 }
    })
    fireEvent.click(button('بعدی'))
    expect(names('grid')).toEqual(['فروردین ۱۴۰۶'])
  })

  it('has titles in the language of the calendar', () => {
    setup({ calendarSystem: 'jalali' })
    expect(
      screen
        .getAllByRole('button')
        .map((element) => element.getAttribute('title'))
        .filter(Boolean)
    ).toEqual(['قبلی', 'بعدی'])
  })

  it('has the class of customization', () => {
    setup({ customization: { classes: { header: 'my-header' } } })
    expect(document.querySelector('.my-header')).toContainElement(
      button('next')
    )
  })

  it('shows the icons in the right buttons', () => {
    setup({
      customization: {
        icons: { next: () => <i>Forward</i>, previous: () => <i>Back</i> }
      }
    })
    expect(screen.getByTitle('next')).toHaveTextContent('Forward')
    expect(screen.getByTitle('previous')).toHaveTextContent('Back')
  })
})
