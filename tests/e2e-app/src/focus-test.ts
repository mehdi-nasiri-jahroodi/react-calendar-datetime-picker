import type { Day, Multi, Range } from '../../../src'

/** Options in the URL of FocusApp */
export interface FocusOptions {
  /** Props of the calendar. The app keeps the value, starting at initValue. */
  props?: Record<string, unknown>
  /** Test DtPicker, with its input or with a custom trigger */
  picker?: 'input' | 'trigger'
  /** The app moves the focus to the other input in onChange */
  onChangeFocusesInput?: boolean
  /** The app moves the focus to the other input in onMonthNavigate */
  onMonthNavigateFocusesInput?: boolean
}

export type Value = Day | Range | Multi | null

/** What the tests can use in the page */
export interface FocusTest {
  /** Change the value from the app, and not with the calendar */
  setValue: (value: Value) => void
  /** Click a day after a render, and before the effects of that render */
  clickAfterRender: (date: string) => void
  /** The day of the last onDateSelect, such as the one Enter selected */
  selected: string | null
  /** The ID of every element that got the focus */
  visited: string[]
}

declare global {
  interface Window {
    focusTest: FocusTest
  }
}
