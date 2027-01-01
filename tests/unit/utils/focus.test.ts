import { afterEach, describe, expect, it } from 'vitest'
import { isFocusElsewhere } from '@/utils/focus'

describe('isFocusElsewhere', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  /** A dialog with a calendar of one day, and a field outside of the calendar */
  const render = (parent: Node) => {
    const dialog = document.createElement('div')
    dialog.tabIndex = -1
    dialog.innerHTML = '<div><button>1</button></div><input />'
    parent.appendChild(dialog)
    return {
      dialog,
      calendar: dialog.querySelector('div')!,
      day: dialog.querySelector('button')!,
      field: dialog.querySelector('input')!
    }
  }

  const places = {
    'the page': () => document.body,
    'open shadow DOM': () =>
      document.body
        .appendChild(document.createElement('div'))
        .attachShadow({ mode: 'open' }),
    'closed shadow DOM': () =>
      document.body
        .appendChild(document.createElement('div'))
        .attachShadow({ mode: 'closed' })
  }

  it.each(Object.entries(places))('in %s', (_name, getPlace) => {
    const { dialog, calendar, day, field } = render(getPlace())
    const fieldOfPage = document.body.appendChild(
      document.createElement('input')
    )
    expect(isFocusElsewhere(calendar)).toBe(false)
    day.focus()
    expect(isFocusElsewhere(calendar)).toBe(false)
    field.focus()
    expect(isFocusElsewhere(calendar)).toBe(true)
    fieldOfPage.focus()
    expect(isFocusElsewhere(calendar)).toBe(true)
    // A dialog can take the focus when the focused day is removed
    dialog.focus()
    expect(isFocusElsewhere(calendar)).toBe(false)
  })
})
