/**
 * Utility functions export
 */

// Date conversion
export {
  gregorianToJalali,
  jalaliToGregorian,
  convertToLocale,
  getToday,
  dateToDay,
  dayToDate,
  convertToJsDate
} from './date-conversion'

// Normalization
export { normalizeInitValue, extractMonthFromValue } from './normalize'

// Formatting
export {
  formatDateForInput,
  formatValueToString,
  dayToString,
  parseDateString,
  parseAndValidateDate,
  toPersianNumeral
} from './formatting'

// Validation
export {
  isValidDay,
  isDateInRange,
  isDateDisabled,
  isDateSelectable,
  compareDays,
  getDaysInMonth,
  validateDay,
  isLeapYear
} from './validation'

// Constraints
export { normalizeConstraintsProps } from './constraints'

// Calendar grid
export { generateCalendarGrid, getYearRange, getMonths } from './calendar-grid'
export type { CalendarDay } from './calendar-grid'

// Weekday utilities
export {
  getEffectiveWeekStart,
  rotateArray,
  getGregorianDayOfWeek,
  isWeekendDay,
  getWeekendPositions,
  getRotatedWeekdayNames,
  getWeekendConfig
} from './weekday-utils'

// Calendar selection
export {
  isDaySelected,
  isDayInRange,
  isRangeStart,
  isRangeEnd
} from './calendar-selection'

// Date comparison and manipulation
export {
  isBefore,
  isAfter,
  isBetween,
  isSameDay,
  isSameMonth,
  isSameYear,
  addDays,
  subtractDays,
  addMonths,
  subtractMonths,
  addYears,
  subtractYears,
  getDifferenceInDays,
  getDifferenceInMonths,
  getDifferenceInYears,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  getStartOfWeek,
  getEndOfWeek,
  getDaysInRange
} from './date-comparison'
