import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { DtCalendar } from '../../../src'

const getTitles = (container: HTMLElement) =>
  [...container.querySelectorAll('.calendar-nav-btn')].map((button) =>
    button.getAttribute('title')
  )

describe('customization.labels', () => {
  it('sets the button titles in the day and month views', () => {
    const { container } = render(
      <DtCalendar
        customization={{
          labels: { nextMonth: 'Forward', previousMonth: 'Back' }
        }}
      />
    )
    expect(getTitles(container)).toEqual(['Back', 'Forward'])

    fireEvent.click(container.querySelector('.calendar-month-btn')!)
    expect(getTitles(container)).toEqual(['Back', 'Forward'])
  })

  it('wins over translations and keeps the other labels', () => {
    const { container } = render(
      <DtCalendar
        customization={{
          labels: { nextMonth: 'Forward' },
          translations: {
            labels: { nextMonth: 'Next one', previousMonth: 'Last one' }
          }
        }}
      />
    )
    expect(getTitles(container)).toEqual(['Last one', 'Forward'])
  })
})
