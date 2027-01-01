import type { ExampleConfig } from '../examples/examplesConfig'

export const keyboardExample: ExampleConfig = {
  title: 'Calendar without an Input',
  description:
    'Click a day, then use the arrow keys (↑↓←→) to go to another date. Press Enter or Space to select it, and T to go to today.',
  component: 'DtCalendar',
  props: {
    showWeekend: true,
    todayBtn: true
  },
  wrapper: 'calendar-container'
}

export const focusTrapExample: ExampleConfig = {
  title: 'Try the Focus Trap',
  description:
    'Open the calendar and press Tab several times: the focus stays in the calendar. Press Escape to close it, and the focus is back on the input.',
  component: 'DtPicker',
  props: {
    placeholder: 'Click to open',
    showWeekend: true,
    todayBtn: true,
    clearBtn: true
  },
  wrapper: 'picker-container'
}
