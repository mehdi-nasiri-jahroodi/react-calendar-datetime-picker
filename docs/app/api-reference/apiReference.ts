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
}

export interface UtilityCategory {
  name: string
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
    name: 'Date Conversion',
    utilities: [
      {
        name: 'getToday',
        signature: 'getToday(calendarSystem: CalendarLocale): Day',
        description: "Today's date"
      },
      {
        name: 'gregorianToJalali',
        signature: 'gregorianToJalali(date: Day): Day',
        description: 'Convert a Gregorian date to Jalali'
      },
      {
        name: 'jalaliToGregorian',
        signature: 'jalaliToGregorian(date: Day): Day',
        description: 'Convert a Jalali date to Gregorian'
      }
    ]
  },
  {
    name: 'Date Comparison',
    utilities: [
      {
        name: 'isBefore',
        signature:
          'isBefore(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if date1 is before date2'
      },
      {
        name: 'isAfter',
        signature:
          'isAfter(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if date1 is after date2'
      },
      {
        name: 'isSameDay',
        signature:
          'isSameDay(date1: Day, date2: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if both are the same day'
      },
      {
        name: 'isSameMonth',
        signature: 'isSameMonth(date1: Day, date2: Day): boolean',
        description: 'True if both are in the same month and year'
      },
      {
        name: 'isSameYear',
        signature: 'isSameYear(date1: Day, date2: Day): boolean',
        description: 'True if both are in the same year'
      },
      {
        name: 'isBetween',
        signature:
          'isBetween(date: Day, start: Day, end: Day, calendarSystem?: CalendarLocale): boolean',
        description: 'True if the date is between start and end, including both'
      },
      {
        name: 'isLeapYear',
        signature:
          'isLeapYear(year: number, calendarSystem?: CalendarLocale): boolean',
        description: 'True if the year is a leap year'
      },
      {
        name: 'getDifferenceInDays',
        signature:
          'getDifferenceInDays(date1: Day, date2: Day, calendarSystem?: CalendarLocale): number',
        description: 'Days from date2 to date1. Positive if date1 is later'
      },
      {
        name: 'getDifferenceInMonths',
        signature: 'getDifferenceInMonths(date1: Day, date2: Day): number',
        description:
          'Months from date2 to date1. Only compares year and month, not the day'
      },
      {
        name: 'getDifferenceInYears',
        signature: 'getDifferenceInYears(date1: Day, date2: Day): number',
        description: 'Full years from date2 to date1, such as an age'
      }
    ]
  },
  {
    name: 'Date Manipulation',
    utilities: [
      {
        name: 'addDays',
        signature:
          'addDays(date: Day, days: number, calendarSystem?: CalendarLocale): Day',
        description: 'Add days'
      },
      {
        name: 'addMonths',
        signature:
          'addMonths(date: Day, months: number, calendarSystem?: CalendarLocale): Day',
        description: 'Add months'
      },
      {
        name: 'addYears',
        signature:
          'addYears(date: Day, years: number, calendarSystem?: CalendarLocale): Day',
        description: 'Add years'
      },
      {
        name: 'subtractDays',
        signature:
          'subtractDays(date: Day, days: number, calendarSystem?: CalendarLocale): Day',
        description: 'Subtract days'
      },
      {
        name: 'subtractMonths',
        signature:
          'subtractMonths(date: Day, months: number, calendarSystem?: CalendarLocale): Day',
        description: 'Subtract months'
      },
      {
        name: 'subtractYears',
        signature:
          'subtractYears(date: Day, years: number, calendarSystem?: CalendarLocale): Day',
        description: 'Subtract years'
      }
    ]
  },
  {
    name: 'Start and End',
    utilities: [
      {
        name: 'startOfDay',
        signature: 'startOfDay(date: Day): Day',
        description: 'The date at 00:00'
      },
      {
        name: 'endOfDay',
        signature: 'endOfDay(date: Day): Day',
        description: 'The date at 23:59'
      },
      {
        name: 'getStartOfWeek',
        signature:
          'getStartOfWeek(date: Day, weekStart: number, calendarSystem?: CalendarLocale): Day',
        description:
          'First day of the week, at 00:00. weekStart is 0 (Sunday) to 6 (Saturday)'
      },
      {
        name: 'getEndOfWeek',
        signature:
          'getEndOfWeek(date: Day, weekStart: number, calendarSystem?: CalendarLocale): Day',
        description:
          'Last day of the week, at 23:59. weekStart is 0 (Sunday) to 6 (Saturday)'
      },
      {
        name: 'startOfMonth',
        signature: 'startOfMonth(date: Day): Day',
        description: 'First day of the month'
      },
      {
        name: 'endOfMonth',
        signature:
          'endOfMonth(date: Day, calendarSystem?: CalendarLocale): Day',
        description: 'Last day of the month'
      },
      {
        name: 'startOfYear',
        signature: 'startOfYear(date: Day): Day',
        description: 'First day of the year'
      },
      {
        name: 'endOfYear',
        signature: 'endOfYear(date: Day, calendarSystem?: CalendarLocale): Day',
        description: 'Last day of the year'
      },
      {
        name: 'getDaysInRange',
        signature:
          'getDaysInRange(range: Range, calendarSystem?: CalendarLocale): Day[]',
        description: 'All days of a range, including the first and last'
      }
    ]
  },
  {
    name: 'Validation',
    utilities: [
      {
        name: 'isValidDay',
        signature:
          'isValidDay(date: Day, calendarSystem: CalendarLocale): boolean',
        description: 'True if the date exists in the calendar'
      },
      {
        name: 'validateDay',
        signature:
          'validateDay(date: unknown, calendarSystem: CalendarLocale): ValidationResult<Day>',
        description: 'Like isValidDay, but also tells you what is wrong'
      },
      {
        name: 'isDateInRange',
        signature:
          'isDateInRange(date: Day, minDate?: Day, maxDate?: Day, calendarSystem?: CalendarLocale): boolean',
        description:
          'True if the date is between minDate and maxDate, including both'
      },
      {
        name: 'isDateSelectable',
        signature:
          'isDateSelectable(date: Day, options: { minDate?: Day; maxDate?: Day; disabledDates?: Day[]; isDateDisabled?: (date: Day) => boolean; calendarSystem?: CalendarLocale }): boolean',
        description: 'True if a user could select the date with these limits'
      }
    ]
  },
  {
    name: 'Parsing and Formatting',
    utilities: [
      {
        name: 'dayToString',
        signature: 'dayToString(date: Day, divider?: string): string',
        description:
          'Date as text, such as 2025/12/25. The default divider is /'
      },
      {
        name: 'formatDateForInput',
        signature:
          "formatDateForInput(value: Day | Range | Multi | Week | null, numberSystem: 'latin' | 'persian', type: CalendarType, showTime?: boolean, fromLabel?: string, toLabel?: string, dateFormat?: string, weekLabel?: string, amPmLabels?: { am: string; pm: string }): string",
        description: 'The text that DtPicker shows in its input'
      },
      {
        name: 'toPersianNumeral',
        signature: 'toPersianNumeral(num: number | string): string',
        description: 'Convert digits to Persian numerals'
      },
      {
        name: 'parseDateString',
        signature:
          'parseDateString(dateString: string, calendarSystem: CalendarLocale, dateFormat?: string): Day | null',
        description: 'Read a date from text. Returns null if it cannot be read'
      },
      {
        name: 'parseAndValidateDate',
        signature:
          'parseAndValidateDate(dateString: string, calendarSystem: CalendarLocale, dateFormat?: string): ValidationResult<Day>',
        description:
          'Like parseDateString, but also checks that the date exists and that the calendar can show the year. Without dateFormat it reads YYYY/MM/DD with /, - or . between the parts'
      },
      {
        name: 'normalizeInitValue',
        signature:
          'normalizeInitValue(value: unknown, calendarSystem: CalendarLocale, type: CalendarType): Day | Range | Multi | Week | null',
        description: 'Convert any value that initValue accepts to Day objects'
      }
    ]
  }
]
