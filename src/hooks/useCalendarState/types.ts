/**
 * Shared types for useCalendarState
 */

import type {
  Day,
  Range,
  Multi,
  Week,
  CalendarLocale,
  CalendarType
} from '../../types'

/**
 * Calendar state
 */
export interface CalendarState {
  /** Currently selected value */
  selectedValue: Day | Range | Multi | Week | null
  /** Currently displayed month */
  displayMonth: Day
  /** Current view: 'calendar', 'months', or 'years' */
  currentView: 'calendar' | 'months' | 'years'
  /**
   * End time of the range being replaced. Kept while only the start of the new
   * range is picked, because the value has no end day to hold it.
   */
  pendingEndTime?: Pick<Day, 'hour' | 'minute'> | null
}

/**
 * Calendar actions
 */
export type CalendarAction =
  | { type: 'SELECT_DATE'; payload: Day }
  | { type: 'SELECT_RANGE_START'; payload: Day }
  | { type: 'SELECT_RANGE_END'; payload: Day }
  | { type: 'SELECT_WEEK'; payload: Day }
  | { type: 'SELECT_RANGE_DIRECT'; payload: Range }
  | { type: 'TOGGLE_MULTI_DATE'; payload: Day }
  | {
      type: 'UPDATE_TIME'
      payload: {
        day: Day
        hour: number
        minute: number
        /** Edited side of a range or week */
        target?: 'from' | 'to'
      }
    }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'SET_DISPLAY_MONTH'; payload: Day }
  | { type: 'NAVIGATE_MONTH'; payload: 'prev' | 'next' }
  | { type: 'SET_VIEW'; payload: 'calendar' | 'months' | 'years' }
  | { type: 'SELECT_MONTH'; payload: number }
  | { type: 'SELECT_YEAR'; payload: number }
  | { type: 'SYNC_INIT_VALUE'; payload: Day | Range | Multi | Week | null }
  | { type: 'ADD_MISSING_TIMES' }
  | { type: 'GO_TO_TODAY' }
  | { type: 'RESET_VIEW' }

/**
 * Reducer context - additional data needed by reducers
 */
export interface ReducerContext {
  type: CalendarType
  calendarSystem: CalendarLocale
  withTime: boolean
  numberOfMonths: number
  weekStart?: number
  minDate?: Day
  maxDate?: Day
}

/**
 * Reducer result - can return state update and/or emitted value
 */
export interface ReducerResult {
  state?: Partial<CalendarState>
  emittedValue?: Day | Range | Multi | Week | null
}
