export interface Prop {
  name: string
  type: string
  default: string
  description: string
}

export interface Component {
  name: string
  description: string
  props: Prop[]
}

export interface Type {
  name: string
  definition: string
}

export interface Utility {
  name: string
  signature: string
  description: string
  /** Code with the result of every call in a comment. A test runs it. */
  example: string
}

export interface UtilityCategory {
  /** For links to the section */
  id: string
  name: string
  description: string
  utilities: Utility[]
}

// Shared props between DtCalendar and DtPicker
export const sharedProps: Prop[] = [
  {
    name: 'initValue',
    type: 'InitValueInput',
    default: 'undefined',
    description:
      'The selected date. Accepts a Day, a Date, a string or a timestamp. Pass a new value to change the selection, or null to clear it.'
  },
  {
    name: 'onChange',
    type: '(value: Day | Range | Multi | null, jsDate?: Date | RangeDate | Date[] | null, formattedString?: string | null) => void',
    default: 'undefined',
    description:
      'Runs when the selected value changes. Gives you the value (Day for single, Range for range and week, Day[] for multi), the same value as a JavaScript Date in local time, and as formatted text. For a range it runs after each click: after the first click, to is null.'
  },
  {
    name: 'type',
    type: 'CalendarType',
    default: "'single'",
    description:
      "What the user can select: one date ('single'), a range ('range'), several dates ('multi') or a full week ('week')."
  },
  {
    name: 'withTime',
    type: 'boolean',
    default: 'false',
    description:
      'Lets the user select a time too. The Day object then has hour and minute. Has no effect with type="multi".'
  },
  {
    name: 'timePicker',
    type: 'ComponentType<TimePickerProps>',
    default: 'undefined',
    description:
      'Pass WheelTimePicker from react-calendar-datetime-picker/addons for scrolling wheels instead of the dropdowns. Your own components are not supported. Needs withTime.'
  },
  {
    name: 'calendarSystem',
    type: 'CalendarSystem',
    default: "'gregorian'",
    description:
      'Which calendar is used: "gregorian" (or "ge") or "jalali" (or "ja"). The language is set with locale.'
  },
  {
    name: 'locale',
    type: 'CalendarUILocale',
    default: "'en' ('fa' for Jalali)",
    description:
      'Language of the calendar: "en", "fa", or an imported language, such as de from react-calendar-datetime-picker/locales. It also sets the text direction and the numerals. It does not change the calendar system.'
  },
  {
    name: 'weekStart',
    type: '0 | 1 | 2 | 3 | 4 | 5 | 6',
    default: '0 (6 for Jalali)',
    description: 'First day of the week, from 0 (Sunday) to 6 (Saturday)'
  },
  {
    name: 'showWeekend',
    type: 'boolean',
    default: 'false',
    description:
      'Shows weekend days in another color: Saturday and Sunday, or Thursday and Friday for Jalali.'
  },
  {
    name: 'todayBtn',
    type: 'boolean',
    default: 'false',
    description:
      'Show a button that goes to the current month. It does not select today.'
  },
  {
    name: 'presetRanges',
    type: 'PresetRangesConfig',
    default: 'undefined',
    description:
      "Buttons for common ranges, such as the last 7 days. Only for type='range'."
  },
  {
    name: 'constraints',
    type: 'CalendarConstraintsInput',
    default: 'undefined',
    description:
      'Limits what can be selected: minDate, maxDate, disabledDates and isDateDisabled. Limits are for whole days and ignore the time.'
  },
  {
    name: 'calenderModalClass',
    type: 'string',
    default: 'undefined',
    description: 'CSS class of the calendar. Use it to override CSS variables.'
  },
  {
    name: 'customization',
    type: 'CalendarCustomization',
    default: 'undefined',
    description: 'Your own CSS classes, icons and texts.'
  },
  {
    name: 'numberOfMonths',
    type: '1 | 2 | 3',
    default: '1',
    description:
      'Number of months to display. They are stacked when they do not fit next to each other'
  },
  {
    name: 'yearListStyle',
    type: "'grid' | 'list'",
    default: "'grid'",
    description: 'Shows the years as a grid or as a list.'
  },
  {
    name: 'dark',
    type: 'boolean',
    default: 'false',
    description:
      'Uses the dark theme. It does not follow the system theme by itself.'
  },
  {
    name: 'onDateSelect',
    type: '(day: Day) => void',
    default: 'undefined',
    description:
      'Runs when a day is clicked, before onChange. Gives you only the clicked day. For the full range or list, use onChange.'
  },
  {
    name: 'onMonthSelect',
    type: '(month: number) => void',
    default: 'undefined',
    description:
      'Runs when a month is selected in the month view. Gives you a number from 1 to 12.'
  },
  {
    name: 'onYearSelect',
    type: '(year: number) => void',
    default: 'undefined',
    description: 'Runs when a year is selected in the year view.'
  },
  {
    name: 'onViewChange',
    type: "(view: 'calendar' | 'months' | 'years') => void",
    default: 'undefined',
    description: 'Runs when the view changes between days, months and years.'
  },
  {
    name: 'onMonthNavigate',
    type: "(direction: 'prev' | 'next') => void",
    default: 'undefined',
    description:
      'Runs when the user goes to the previous or next month: with the buttons, Page Up/Down, Ctrl + Left/Right, or the arrow keys at the end of a month.'
  },
  {
    name: 'onGoToToday',
    type: '() => void',
    default: 'undefined',
    description:
      'Runs when the Today button is clicked or the T key is pressed.'
  },
  {
    name: 'enlargeSelectedDay',
    type: 'boolean',
    default: 'true',
    description: 'Shows the number of the selected day larger.'
  },
  {
    name: 'showGregorianDays',
    type: 'boolean',
    default: 'false',
    description:
      'Shows the Gregorian day under every day of the Jalali calendar. It does nothing in the Gregorian calendar.'
  },
  {
    name: 'dateFormat',
    type: 'string',
    default: 'undefined',
    description:
      'Format of the text in the input and in onChange, such as "DD/MM/YYYY". The default is YYYY/MM/DD. Strings in initValue are read with this format too. Other strings need a clear order, such as YYYY-MM-DD.'
  },
  {
    name: 'onError',
    type: '(errors: CalendarError[]) => void',
    default: 'undefined',
    description:
      'Runs when initValue or constraints are invalid, such as 30 February, a range that ends before it starts or a week of more than 7 days, or when initValue is outside the constraints. Such a value is not shown. With multiple dates, the other dates stay selected. Gives you a list of errors with field, value and message. It does not run when the errors are gone.'
  }
]

// How the shared props are grouped on the API Reference page
export const sharedPropGroups = [
  { title: 'Value', props: ['initValue', 'onChange', 'type'] },
  { title: 'Time', props: ['withTime', 'timePicker'] },
  {
    title: 'Calendar and language',
    props: ['calendarSystem', 'locale', 'weekStart', 'dateFormat']
  },
  { title: 'Limits and errors', props: ['constraints', 'onError'] },
  {
    title: 'Display',
    props: [
      'dark',
      'numberOfMonths',
      'todayBtn',
      'presetRanges',
      'showWeekend',
      'yearListStyle',
      'enlargeSelectedDay',
      'showGregorianDays',
      'calenderModalClass',
      'customization'
    ]
  },
  {
    title: 'Events',
    props: [
      'onDateSelect',
      'onMonthSelect',
      'onYearSelect',
      'onViewChange',
      'onMonthNavigate',
      'onGoToToday'
    ]
  }
]

// Props only available in DtPicker
export const dtPickerOnlyProps: Prop[] = [
  {
    name: 'showTimeInput',
    type: 'boolean',
    default: 'false',
    description: 'Shows the time in the input. Needs withTime.'
  },
  {
    name: 'clearBtn',
    type: 'boolean',
    default: 'false',
    description: 'Shows a button in the input that clears the date.'
  },
  {
    name: 'isRequired',
    type: 'boolean',
    default: 'false',
    description:
      'A form cannot be submitted without a date. Has no effect with triggerElement.'
  },
  {
    name: 'isDisabled',
    type: 'boolean',
    default: 'false',
    description: 'The picker cannot be opened or changed.'
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'Select date'",
    description: 'Text in the empty input. The default is translated.'
  },
  {
    name: 'inputClass',
    type: 'string',
    default: 'undefined',
    description: 'CSS class of the element around the input.'
  },
  {
    name: 'autoClose',
    type: 'boolean',
    default: 'true, or false with withTime',
    description:
      'Closes the calendar after a day is selected. Changing the time never closes it.'
  },
  {
    name: 'inputId',
    type: 'string',
    default: 'undefined',
    description: 'The id of the input. Use it in the htmlFor of a label.'
  },
  {
    name: 'triggerElement',
    type: 'ReactNode',
    default: 'undefined',
    description:
      'Your own element that opens the calendar, such as a button. It replaces the input.'
  },
  {
    name: 'triggerClass',
    type: 'string',
    default: 'undefined',
    description: 'CSS class of the element around triggerElement.'
  }
]

// Props only available in DtCalendar
export const dtCalendarOnlyProps: Prop[] = [
  {
    name: 'onCalenderChange',
    type: '(date: Day | Range | Multi | null) => void',
    default: 'undefined',
    description:
      'Runs when the user changes the value, after onChange. Unlike onChange, it does not run when an initValue such as a string is converted to a Day.'
  }
]

// Keep components array for backward compatibility (not used in new structure)
export const components: Component[] = []

export const types: Type[] = [
  {
    name: 'CalendarType',
    definition: "type CalendarType = 'single' | 'range' | 'multi' | 'week'"
  },
  {
    name: 'CalendarLocale',
    definition: "type CalendarLocale = 'gregorian' | 'jalali'"
  },
  {
    name: 'CalendarSystem',
    definition: "type CalendarSystem = 'gregorian' | 'jalali' | 'ge' | 'ja'"
  },
  {
    name: 'DateInput',
    definition: 'type DateInput = Day | Date | string | number'
  },
  {
    name: 'InitValueInput',
    definition: `type InitValueInput =
  | DateInput
  | { from: DateInput; to: DateInput | null }
  | DateInput[]
  | null`
  },
  {
    name: 'Day',
    definition: `interface Day {
  year: number
  month: number
  day: number
  fullDay?: string
  hour?: number
  minute?: number
}`
  },
  {
    name: 'Range',
    definition: `interface Range {
  from: Day
  to: Day | null // null while only the start is picked
}`
  },
  {
    name: 'CalendarConstraintsInput',
    definition: `interface CalendarConstraintsInput {
  maxDate?: DateInput
  minDate?: DateInput
  disabledDates?: DateInput[]
  isDateDisabled?: (date: Day) => boolean
}`
  },
  {
    name: 'CalendarClasses',
    definition: `interface CalendarClasses {
  header?: string
  days?: string
  months?: string
  years?: string
}`
  },
  {
    name: 'CalendarIcons',
    definition: `interface CalendarIcons {
  next?: React.ComponentType<{ className?: string }>
  previous?: React.ComponentType<{ className?: string }>
  calendar?: React.ComponentType<{ className?: string }>
}`
  },
  {
    name: 'CalendarUILocale',
    definition: "type CalendarUILocale = 'en' | 'fa' | CalendarTranslations"
  },
  {
    name: 'RangeDate',
    definition: `interface RangeDate {
  from: Date
  to: Date | null
}`
  },
  {
    name: 'ValidationResult',
    definition: `interface ValidationResult<T> {
  success: boolean
  data?: T // Only when success is true
  error?: { code: string; message: string; details?: unknown }
}`
  },
  {
    name: 'CalendarLabels',
    definition: `interface CalendarLabels {
  nextMonth?: string // Title of the next button
  previousMonth?: string // Title of the previous button
}`
  },
  {
    name: 'CalendarCustomization',
    definition: `interface CalendarCustomization {
  classes?: CalendarClasses
  icons?: CalendarIcons
  labels?: CalendarLabels
  translations?: CalendarTranslationsInput
}`
  },
  {
    name: 'CalendarListStyle',
    definition: "type CalendarListStyle = 'grid' | 'list'"
  },
  {
    name: 'TimePickerProps',
    definition: `interface TimePickerProps {
  columns: TimeColumn[] // hour, minute and, with 12 hours, AM/PM
  hour: number // 0-23
  minute: number // 0-59
  onTimeChange: (hour: number, minute: number) => void // sets both at once
  label?: string
  disabled: boolean
}

interface TimeColumn {
  name: 'hour' | 'minute' | 'ampm'
  label: string
  options: { value: number; label: string }[]
  value: number
  onChange: (value: number) => void
}`
  }
]

export const utilityCategories: UtilityCategory[] = [
  {
    id: 'calendar-conversion',
    name: 'Date Conversion',
    description:
      "Get today's date, and convert dates between the Gregorian and Jalali calendars.",
    utilities: [
      {
        name: 'getToday',
        signature: 'getToday(calendarSystem: CalendarLocale): Day',
        description: "Today's date in the time zone of the user",
        example: `getToday('gregorian')
// { year: 2026, month: 5, day: 8 }

getToday('jalali')
// { year: 1405, month: 2, day: 18 }`
      },
      {
        name: 'gregorianToJalali',
        signature: 'gregorianToJalali(date: Day): Day',
        description: 'Convert a Gregorian date to Jalali',
        example: `gregorianToJalali({ year: 2026, month: 5, day: 8 })
// { year: 1405, month: 2, day: 18 }`
      },
      {
        name: 'jalaliToGregorian',
        signature: 'jalaliToGregorian(date: Day): Day',
        description: 'Convert a Jalali date to Gregorian',
        example: `jalaliToGregorian({ year: 1405, month: 2, day: 18 })
// { year: 2026, month: 5, day: 8 }`
      }
    ]
  },
  {
    id: 'date-comparison',
    name: 'Date Comparison',
    description:
      'Compare dates, and count the time between them. They only look at the day, not at the time.',
    utilities: [
      {
        name: 'isBefore',
        signature:
          'isBefore(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if date1 is before date2',
        example: `const checkIn = { year: 2026, month: 5, day: 8 }
const checkOut = { year: 2026, month: 5, day: 12 }

isBefore(checkIn, checkOut) // true
isBefore(checkOut, checkIn) // false
isBefore(checkIn, checkIn) // false`
      },
      {
        name: 'isAfter',
        signature:
          'isAfter(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if date1 is after date2',
        example: `const checkIn = { year: 2026, month: 5, day: 8 }
const checkOut = { year: 2026, month: 5, day: 12 }

isAfter(checkOut, checkIn) // true
isAfter(checkIn, checkOut) // false
isAfter(checkIn, checkIn) // false`
      },
      {
        name: 'isSameDay',
        signature:
          'isSameDay(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if both are the same day',
        example: `const morning = { year: 2026, month: 5, day: 8, hour: 9 }
const evening = { year: 2026, month: 5, day: 8, hour: 20 }
const nextDay = { year: 2026, month: 5, day: 9 }

isSameDay(morning, evening) // true
isSameDay(morning, nextDay) // false`
      },
      {
        name: 'isSameMonth',
        signature: 'isSameMonth(date1: Day, date2: Day): boolean',
        description: 'True if both are in the same month and year',
        example: `const may8 = { year: 2026, month: 5, day: 8 }
const may30 = { year: 2026, month: 5, day: 30 }
const may8LastYear = { year: 2025, month: 5, day: 8 }

isSameMonth(may8, may30) // true
isSameMonth(may8, may8LastYear) // false`
      },
      {
        name: 'isSameYear',
        signature: 'isSameYear(date1: Day, date2: Day): boolean',
        description: 'True if both are in the same year',
        example: `const may = { year: 2026, month: 5, day: 8 }
const december = { year: 2026, month: 12, day: 31 }
const january = { year: 2027, month: 1, day: 1 }

isSameYear(may, december) // true
isSameYear(december, january) // false`
      },
      {
        name: 'isBetween',
        signature:
          'isBetween(date: Day, start: Day, end: Day, calendarSystem?: CalendarLocale): boolean',
        description:
          'True if the date is between start and end, including both. The order of start and end does not matter',
        example: `const start = { year: 2026, month: 5, day: 1 }
const end = { year: 2026, month: 5, day: 31 }

isBetween({ year: 2026, month: 5, day: 8 }, start, end) // true
isBetween({ year: 2026, month: 5, day: 31 }, start, end) // true
isBetween({ year: 2026, month: 6, day: 1 }, start, end) // false`
      },
      {
        name: 'isLeapYear',
        signature:
          'isLeapYear(year: number, calendarSystem?: CalendarLocale): boolean',
        description: 'True if the year is a leap year in the calendar',
        example: `isLeapYear(2028) // true
isLeapYear(2026) // false
isLeapYear(1403, 'jalali') // true`
      },
      {
        name: 'getDifferenceInDays',
        signature:
          'getDifferenceInDays(date1: Day, date2: Day, calendarSystem?: CalendarLocale): number',
        description:
          'Days from date2 to date1. Positive if date1 is later, negative if it is earlier, and 0 for the same day',
        example: `const checkIn = { year: 2026, month: 5, day: 8 }
const checkOut = { year: 2026, month: 5, day: 12 }

getDifferenceInDays(checkOut, checkIn) // 4
getDifferenceInDays(checkIn, checkOut) // -4`
      },
      {
        name: 'getDifferenceInMonths',
        signature: 'getDifferenceInMonths(date1: Day, date2: Day): number',
        description:
          'Months from date2 to date1. Only compares year and month, not the day',
        example: `const january31 = { year: 2026, month: 1, day: 31 }
const february1 = { year: 2026, month: 2, day: 1 }
const may8 = { year: 2026, month: 5, day: 8 }

getDifferenceInMonths(may8, january31) // 4
getDifferenceInMonths(february1, january31) // 1`
      },
      {
        name: 'getDifferenceInYears',
        signature: 'getDifferenceInYears(date1: Day, date2: Day): number',
        description: 'Full years from date2 to date1, such as an age',
        example: `const birthday = { year: 1990, month: 5, day: 15 }

getDifferenceInYears({ year: 2026, month: 5, day: 14 }, birthday) // 35
getDifferenceInYears({ year: 2026, month: 5, day: 15 }, birthday) // 36`
      }
    ]
  },
  {
    id: 'date-manipulation',
    name: 'Date Manipulation',
    description:
      'Add or subtract days, months and years. They return a new date, and keep the time if it has one.',
    utilities: [
      {
        name: 'addDays',
        signature:
          'addDays(date: Day, days: number, calendarSystem?: CalendarLocale): Day',
        description: 'Add days. A negative number subtracts them',
        example: `addDays({ year: 2026, month: 5, day: 30 }, 3)
// { year: 2026, month: 6, day: 2 }

addDays({ year: 1405, month: 2, day: 30 }, 3, 'jalali')
// { year: 1405, month: 3, day: 2 }`
      },
      {
        name: 'addMonths',
        signature:
          'addMonths(date: Day, months: number, calendarSystem?: CalendarLocale): Day',
        description:
          'Add months. If the new month is shorter, you get its last day',
        example: `addMonths({ year: 2026, month: 5, day: 8 }, 2)
// { year: 2026, month: 7, day: 8 }

addMonths({ year: 2026, month: 1, day: 31 }, 1)
// { year: 2026, month: 2, day: 28 }`
      },
      {
        name: 'addYears',
        signature:
          'addYears(date: Day, years: number, calendarSystem?: CalendarLocale): Day',
        description:
          'Add years. February 29 becomes February 28 when the new year is not a leap year',
        example: `addYears({ year: 2026, month: 5, day: 8 }, 1)
// { year: 2027, month: 5, day: 8 }

addYears({ year: 2028, month: 2, day: 29 }, 1)
// { year: 2029, month: 2, day: 28 }`
      },
      {
        name: 'subtractDays',
        signature:
          'subtractDays(date: Day, days: number, calendarSystem?: CalendarLocale): Day',
        description: 'Subtract days',
        example: `subtractDays({ year: 2026, month: 5, day: 2 }, 3)
// { year: 2026, month: 4, day: 29 }`
      },
      {
        name: 'subtractMonths',
        signature:
          'subtractMonths(date: Day, months: number, calendarSystem?: CalendarLocale): Day',
        description:
          'Subtract months. If the new month is shorter, you get its last day',
        example: `subtractMonths({ year: 2026, month: 1, day: 8 }, 2)
// { year: 2025, month: 11, day: 8 }`
      },
      {
        name: 'subtractYears',
        signature:
          'subtractYears(date: Day, years: number, calendarSystem?: CalendarLocale): Day',
        description: 'Subtract years',
        example: `subtractYears({ year: 2026, month: 5, day: 8 }, 18)
// { year: 2008, month: 5, day: 8 }`
      }
    ]
  },
  {
    id: 'date-boundaries',
    name: 'Start and End',
    description:
      'Get the first or last day of a period, or all days of a range. Useful for filters and reports.',
    utilities: [
      {
        name: 'startOfDay',
        signature: 'startOfDay(date: Day): Day',
        description:
          'The date at 00:00. Use it as the start of a filter that includes the whole day',
        example: `startOfDay({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 5, day: 8, hour: 0, minute: 0 }`
      },
      {
        name: 'endOfDay',
        signature: 'endOfDay(date: Day): Day',
        description:
          'The date at 23:59. Use it as the end of a filter that includes the whole day',
        example: `endOfDay({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 5, day: 8, hour: 23, minute: 59 }`
      },
      {
        name: 'getStartOfWeek',
        signature:
          'getStartOfWeek(date: Day, weekStart: number, calendarSystem?: CalendarLocale): Day',
        description:
          'First day of the week, at 00:00. weekStart is the day that weeks start on: 0 (Sunday), 1 (Monday) to 6 (Saturday)',
        example: `const friday = { year: 2026, month: 5, day: 8 }
const sunday = 0
const monday = 1

getStartOfWeek(friday, monday)
// { year: 2026, month: 5, day: 4, hour: 0, minute: 0 }

getStartOfWeek(friday, sunday)
// { year: 2026, month: 5, day: 3, hour: 0, minute: 0 }`
      },
      {
        name: 'getEndOfWeek',
        signature:
          'getEndOfWeek(date: Day, weekStart: number, calendarSystem?: CalendarLocale): Day',
        description:
          'Last day of the week, at 23:59. weekStart is the day that weeks start on: 0 (Sunday), 1 (Monday) to 6 (Saturday)',
        example: `const friday = { year: 2026, month: 5, day: 8 }
const sunday = 0
const monday = 1

getEndOfWeek(friday, monday)
// { year: 2026, month: 5, day: 10, hour: 23, minute: 59 }

getEndOfWeek(friday, sunday)
// { year: 2026, month: 5, day: 9, hour: 23, minute: 59 }`
      },
      {
        name: 'startOfMonth',
        signature: 'startOfMonth(date: Day): Day',
        description: 'First day of the month, at 00:00',
        example: `startOfMonth({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 5, day: 1, hour: 0, minute: 0 }`
      },
      {
        name: 'endOfMonth',
        signature:
          'endOfMonth(date: Day, calendarSystem?: CalendarLocale): Day',
        description: 'Last day of the month, at 23:59',
        example: `endOfMonth({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 5, day: 31, hour: 23, minute: 59 }

endOfMonth({ year: 1405, month: 2, day: 18 }, 'jalali')
// { year: 1405, month: 2, day: 31, hour: 23, minute: 59 }`
      },
      {
        name: 'startOfYear',
        signature: 'startOfYear(date: Day): Day',
        description: 'First day of the year, at 00:00',
        example: `startOfYear({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 1, day: 1, hour: 0, minute: 0 }`
      },
      {
        name: 'endOfYear',
        signature: 'endOfYear(date: Day, calendarSystem?: CalendarLocale): Day',
        description: 'Last day of the year, at 23:59',
        example: `endOfYear({ year: 2026, month: 5, day: 8 })
// { year: 2026, month: 12, day: 31, hour: 23, minute: 59 }

endOfYear({ year: 1405, month: 2, day: 18 }, 'jalali')
// { year: 1405, month: 12, day: 29, hour: 23, minute: 59 }`
      },
      {
        name: 'getDaysInRange',
        signature:
          'getDaysInRange(range: Range, calendarSystem?: CalendarLocale): Day[]',
        description:
          'All days of a range, including the first and last. Useful to loop over them',
        example: `getDaysInRange({
  from: { year: 2026, month: 5, day: 30 },
  to: { year: 2026, month: 6, day: 1 }
})
// [
//   { year: 2026, month: 5, day: 30 },
//   { year: 2026, month: 5, day: 31 },
//   { year: 2026, month: 6, day: 1 }
// ]`
      }
    ]
  },
  {
    id: 'validation',
    name: 'Validation',
    description: 'Check if a date exists, and if a user could select it.',
    utilities: [
      {
        name: 'isValidDay',
        signature:
          'isValidDay(date: Day, calendarSystem: CalendarLocale): boolean',
        description: 'True if the date exists in the calendar',
        example: `isValidDay({ year: 2026, month: 2, day: 28 }, 'gregorian') // true
isValidDay({ year: 2026, month: 2, day: 30 }, 'gregorian') // false`
      },
      {
        name: 'validateDay',
        signature:
          'validateDay(date: unknown, calendarSystem: CalendarLocale): ValidationResult<Day>',
        description: 'Like isValidDay, but also tells you what is wrong',
        example: `const february30 = { year: 2026, month: 2, day: 30 }
const result = validateDay(february30, 'gregorian')

result.success // false
result.error?.code // 'INVALID_DATE'
result.error?.message
// 'Invalid gregorian date: Day 30 does not exist in month 2 of year 2026'`
      },
      {
        name: 'isDateInRange',
        signature:
          'isDateInRange(date: Day, minDate?: Day, maxDate?: Day, calendarSystem?: CalendarLocale): boolean',
        description:
          'True if the date is between minDate and maxDate, including both',
        example: `const minDate = { year: 2026, month: 5, day: 1 }
const maxDate = { year: 2026, month: 5, day: 31 }

isDateInRange({ year: 2026, month: 5, day: 8 }, minDate, maxDate) // true
isDateInRange({ year: 2026, month: 6, day: 8 }, minDate, maxDate) // false
isDateInRange({ year: 2026, month: 6, day: 8 }, minDate) // true`
      },
      {
        name: 'isDateSelectable',
        signature:
          'isDateSelectable(date: Day, options: { minDate?: Day; maxDate?: Day; disabledDates?: Day[]; isDateDisabled?: (date: Day) => boolean; calendarSystem?: CalendarLocale }): boolean',
        description: 'True if a user could select the date with these limits',
        example: `const limits = {
  minDate: { year: 2026, month: 5, day: 1 },
  disabledDates: [{ year: 2026, month: 5, day: 9 }]
}

isDateSelectable({ year: 2026, month: 5, day: 8 }, limits) // true
isDateSelectable({ year: 2026, month: 5, day: 9 }, limits) // false
isDateSelectable({ year: 2026, month: 4, day: 30 }, limits) // false`
      }
    ]
  },
  {
    id: 'parsing-and-formatting',
    name: 'Parsing and Formatting',
    description: 'Turn dates into text, and text into dates.',
    utilities: [
      {
        name: 'dayToString',
        signature: 'dayToString(date: Day, divider?: string): string',
        description:
          'Date as text, such as 2025/12/25. The default divider is /',
        example: `const date = { year: 2026, month: 5, day: 8 }

dayToString(date) // '2026/05/08'
dayToString(date, '-') // '2026-05-08'`
      },
      {
        name: 'formatDateForInput',
        signature:
          "formatDateForInput(value: Day | Range | Multi | Week | null, numberSystem: 'latin' | 'persian', type: CalendarType, showTime?: boolean, fromLabel?: string, toLabel?: string, dateFormat?: string, weekLabel?: string, amPmLabels?: { am: string; pm: string }): string",
        description: 'The text that DtPicker shows in its input',
        example: `const from = { year: 2026, month: 5, day: 8, hour: 14, minute: 30 }
const to = { year: 2026, month: 5, day: 12, hour: 10, minute: 0 }

formatDateForInput(from, 'latin', 'single') // '2026/05/08'
formatDateForInput(from, 'latin', 'single', true) // '2026/05/08 14:30'
formatDateForInput({ from, to }, 'latin', 'range')
// 'from 2026/05/08 to 2026/05/12'

formatDateForInput(
  from,
  'latin',
  'single',
  false,
  'from',
  'to',
  'DD.MM.YYYY'
)
// '08.05.2026'`
      },
      {
        name: 'toPersianNumeral',
        signature: 'toPersianNumeral(num: number | string): string',
        description: 'Convert digits to Persian numerals',
        example: `toPersianNumeral(1405) // '۱۴۰۵'
toPersianNumeral('1405/02/18') // '۱۴۰۵/۰۲/۱۸'`
      },
      {
        name: 'parseDateString',
        signature:
          'parseDateString(dateString: string, calendarSystem: CalendarLocale, dateFormat?: string): Day | null',
        description: 'Read a date from text. Returns null if it cannot be read',
        example: `parseDateString('2026-05-08', 'gregorian')
// { year: 2026, month: 5, day: 8 }

parseDateString('08.05.2026', 'gregorian', 'DD.MM.YYYY')
// { year: 2026, month: 5, day: 8 }

parseDateString('tomorrow', 'gregorian') // null`
      },
      {
        name: 'parseAndValidateDate',
        signature:
          'parseAndValidateDate(dateString: string, calendarSystem: CalendarLocale, dateFormat?: string): ValidationResult<Day>',
        description:
          'Like parseDateString, but also checks that the date exists and that the calendar can show the year. Without dateFormat it reads YYYY/MM/DD with /, - or . between the parts',
        example: `parseAndValidateDate('2026-05-08', 'gregorian')
// { success: true, data: { year: 2026, month: 5, day: 8 } }

const result = parseAndValidateDate('2026-02-30', 'gregorian')

result.success // false
result.error?.code // 'INVALID_DATE'`
      },
      {
        name: 'normalizeInitValue',
        signature:
          'normalizeInitValue(value: unknown, calendarSystem: CalendarLocale, type: CalendarType): Day | Range | Multi | Week | null',
        description: 'Convert any value that initValue accepts to Day objects',
        example: `normalizeInitValue('2026-05-08', 'gregorian', 'single')
// { year: 2026, month: 5, day: 8, hour: 0, minute: 0 }

normalizeInitValue(new Date(2026, 4, 8, 14, 30), 'gregorian', 'single')
// { year: 2026, month: 5, day: 8, hour: 14, minute: 30 }

normalizeInitValue('2026-05-08', 'jalali', 'single')
// { year: 1405, month: 2, day: 18, hour: 0, minute: 0 }`
      }
    ]
  }
]
