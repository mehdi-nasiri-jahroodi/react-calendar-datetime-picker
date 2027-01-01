/**
 * Content definitions for example categories.
 * Used with CategoryContentDisplay component to render category descriptions.
 */

export const examplesContent = {
  Basic: {
    intro:
      'React Calendar DateTime Picker provides two main components for different use cases:'
  },
  'Calendar Systems': {
    intro:
      '`calendarSystem` sets which calendar is used: Gregorian or Jalali. `locale` sets the language. You can combine them freely.',
    typeDefinitions: [
      `type CalendarSystem = 'gregorian' | 'jalali' | 'ge' | 'ja'
// Default: 'ge' (Gregorian)`
    ],
    details: [
      {
        title: 'Calendar Systems:',
        content: `• \`gregorian\` or \`ge\` - Gregorian calendar (Western calendar system) - Default
• \`jalali\` or \`ja\` - Jalali calendar (Persian/Iranian calendar system)
Without \`locale\`, the Jalali calendar is in Persian and the Gregorian calendar in English.`
      }
    ]
  },
  Types: {
    intro:
      'The `type` prop determines the selection behavior of the calendar component. You can choose from four different selection types, each with its own use case and return value format.',
    typeDefinitions: [
      `type CalendarType = 'single' | 'range' | 'multi' | 'week'`
    ],
    details: [
      {
        title: 'Selection Types:',
        content: `• single - Select a single date (default). Returns a \`Day\` object or null.
• range - Select a date range. Returns a \`Range\` object with \`from\` and \`to\` properties, or null.
• multi - Select multiple dates. Returns a \`Multi\` array of \`Day\` objects, or null.
• week - Select an entire week at once. Returns a \`Range\` object representing the week, or null.`
      }
    ]
  },
  Time: {
    intro:
      'The calendar component supports time selection through the `withTime` prop. When enabled, users can select both date and time. The time format is determined by the `dateFormat` prop using time tokens: `HH` for 24-hour format or `hh` with `A`/`a` for 12-hour format.',
    typeDefinitions: [
      `withTime?: boolean
timePicker?: ComponentType<TimePickerProps>
dateFormat?: string`
    ],
    details: [
      {
        title: 'Props:',
        content: `• withTime - When set to \`true\`, enables time selection. The selected \`Day\` object will include \`hour\` and \`minute\` properties. It has no effect with \`type="multi"\`.
• timePicker - Only accepts \`WheelTimePicker\`, which shows wheels to scroll, drag or click instead of the dropdowns. Your own components are not supported. It has its own import, \`react-calendar-datetime-picker/addons\`, so only apps that use it download it.
• dateFormat - Custom format string that supports time tokens:
  • \`HH\` - 24-hour format (00-23)
  • \`hh\` - 12-hour format (01-12) with \`A\` (AM/PM) or \`a\` (am/pm)
  • \`mm\` - Minutes (00-59)
  • \`DtPicker\` only shows the time in its input with \`showTimeInput\`
  • Examples: "YYYY-MM-DD HH:mm" (24-hour), "MM/DD/YYYY hh:mm A" (12-hour)`
      }
    ]
  },
  'Week Settings': {
    intro:
      'The calendar component supports week configuration through the `weekStart` and `showWeekend` props. Control which day the week begins with and whether weekends are visually highlighted. Weekend days differ by calendar system: Saturday and Sunday for Gregorian, Thursday and Friday for Jalali.',
    typeDefinitions: [
      `weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6 // 0 = Sunday, 6 = Saturday
showWeekend?: boolean`
    ],
    details: [
      {
        title: 'Props:',
        content: `• weekStart - Determines the first day of the week:
  • 0 - Sunday (default for Gregorian calendar)
  • 1 - Monday (common in Europe)
  • 2 - Tuesday
  • 3 - Wednesday
  • 4 - Thursday
  • 5 - Friday
  • 6 - Saturday (default for Jalali calendar)
  If not specified, defaults to 0 (Sunday) for Gregorian calendar and 6 (Saturday) for Jalali calendar.
• showWeekend - When set to \`true\`, visually highlights weekend days:
  • Gregorian calendar: Saturday (6) and Sunday (0) are highlighted
  • Jalali calendar: Thursday (4) and Friday (5) are highlighted
  Defaults to \`false\`.`
      }
    ]
  },
  Callbacks: {
    intro:
      'The calendar component provides several callback functions that allow you to respond to user interactions and state changes. These callbacks enable you to track date selections, view changes, navigation events, and more.',
    typeDefinitions: [
      `// Main callback - type depends on selection type
onChange?: (
  value: Day | Range | Multi | null,
  jsDate?: Date | RangeDate | Date[] | null,
  formattedString?: string | null
) => void

// Event-specific callbacks
onDateSelect?: (day: Day) => void
onMonthSelect?: (month: number) => void
onYearSelect?: (year: number) => void
onViewChange?: (view: 'calendar' | 'months' | 'years') => void
onMonthNavigate?: (direction: 'prev' | 'next') => void
onGoToToday?: () => void`
    ],
    details: [
      {
        title: 'Callbacks:',
        content: `• onChange - Main callback fired when the selected date value changes. The type of the first parameter depends on the \`type\` prop:
  • type='single' - Receives \`Day | null\`
  • type='range' - Receives \`Range | null\`. Runs after each click: after the first click, \`to\` is \`null\`
  • type='multi' - Receives \`Multi | null\`
  • type='week' - Receives \`Week | null\`
• onDateSelect - Fired when a date is clicked, before the final selection is confirmed. Receives the raw \`Day\` object that was clicked.
• onMonthSelect - Fired when a month is selected in the month selection view. Receives the month number (1-12).
• onYearSelect - Fired when a year is selected in the year selection view. Receives the year number.
• onViewChange - Fired when the calendar view changes between calendar, months, or years. Receives the new view name.
• onMonthNavigate - Fired when navigating between months with the previous/next buttons, Page Up/Down, Ctrl + Left/Right, or the arrow keys at the end of a month. Receives \`'prev'\` or \`'next'\`.
• onGoToToday - Fired when the "Today" button is clicked or the T key is pressed. No parameters.`
      }
    ]
  },
  Constraints: {
    intro:
      'The calendar component supports date constraints through the `constraints` prop. You can restrict date selection by setting minimum and maximum dates, disabling specific dates, or using a custom validation function.',
    typeDefinitions: [
      `interface CalendarConstraintsInput {
  minDate?: Day | Date | string | number
  maxDate?: Day | Date | string | number
  disabledDates?: (Day | Date | string | number)[]
  isDateDisabled?: (date: Day) => boolean
}`
    ],
    details: [
      {
        title: 'Props:',
        content: `• minDate - Sets the minimum selectable date. Dates before this date will be disabled. Accepts \`Day\`, \`Date\`, date string, or timestamp.
• maxDate - Sets the maximum selectable date. Dates after this date will be disabled. Accepts \`Day\`, \`Date\`, date string, or timestamp.
• disabledDates - Array of specific dates to disable. Each date can be a \`Day\`, \`Date\`, date string, or timestamp.
• isDateDisabled - Custom function to determine if a date should be disabled. Receives a \`Day\` object and returns \`true\` if the date should be disabled. Useful for disabling weekends or for your own rules. With the Jalali calendar it receives a Jalali date, so convert it with \`jalaliToGregorian\` before you create a \`Date\`.
Limits are for whole days and ignore the time: with \`withTime\` and \`minDate: new Date()\`, an earlier time today can still be selected, and today starts at 00:00 when it is picked. Check the time in \`onChange\` if it matters.`
      }
    ]
  },
  'Date Formatting': {
    intro:
      'The calendar component allows you to customize the date format displayed in the input field (for `DtPicker`) using the `dateFormat` prop. It is also used to read strings in `initValue`. The value you get in `onChange` stays a `Day` object.',
    typeDefinitions: ['dateFormat?: string'],
    details: [
      {
        title: 'Format Tokens:',
        content: `• \`YYYY\` - 4-digit year (e.g., 2025)
• \`MM\` - 2-digit month (e.g., 01-12)
• \`DD\` - 2-digit day (e.g., 01-31)`
      },
      {
        title: 'Examples:',
        content: `• \`"DD/MM/YYYY"\` - European format (e.g., 25/12/2025)
• \`"MM-DD-YYYY"\` - US format (e.g., 12-25-2025)
• \`"YYYY-MM-DD"\` - ISO format (e.g., 2025-12-25)
• \`"YYYY년 MM월 DD일"\` - Custom format with text (e.g., 2025년 12월 25일)`
      }
    ]
  },
  'Display Options': {
    intro:
      'The calendar component provides various display options to customize the user interface. Control visual elements like weekend highlighting, buttons, and preset range selections.',
    typeDefinitions: [
      `showWeekend?: boolean
showGregorianDays?: boolean
todayBtn?: boolean
clearBtn?: boolean
presetRanges?: PresetRangesConfig

interface PresetRangesConfig {
  yesterday?: boolean      // Show "Yesterday" button
  last7days?: boolean      // Show "Last 7 days" button
  last30days?: boolean     // Show "Last 30 days" button
  thisMonth?: boolean      // Show "This month" button
  lastMonth?: boolean      // Show "Last month" button
  custom?: CustomPresetRange[]  // Array of custom preset ranges
}

interface CustomPresetRange {
  label: string  // Button label text
  range: Range   // Date range (from and to dates)
}`
    ],
    details: [
      {
        title: 'Props:',
        content: `• showWeekend - When set to \`true\`, visually highlights weekend days. Weekend days differ by calendar system: Saturday and Sunday for Gregorian, Thursday and Friday for Jalali. Defaults to \`false\`.
• showGregorianDays - When set to \`true\`, shows the Gregorian day under every day of the Jalali calendar. It does nothing in the Gregorian calendar. Change its size and color with \`--calendar-gregorian-day-font-size\` and \`--calendar-text-gregorian-day\`. Defaults to \`false\`.
• todayBtn - When set to \`true\`, displays a "Today" button in the calendar footer that goes to the current month. It does not select today. Defaults to \`false\`.
• clearBtn - When set to \`true\`, displays a "Clear" button in the \`DtPicker\` input field that resets the selection. Only available for \`DtPicker\`. Defaults to \`false\`.
• presetRanges - Configuration object for preset date range buttons (only available when \`type='range'\`). Options include:
  • \`yesterday\` - Show "Yesterday" button
  • \`last7days\` - Show "Last 7 days" button
  • \`last30days\` - Show "Last 30 days" button
  • \`thisMonth\` - Show "This month" button
  • \`lastMonth\` - Show "Last month" button
  • \`custom\` - Array of custom preset ranges with custom labels and date ranges
  With \`withTime\`, presets start at 00:00 and end at 23:59. A custom preset can have its own times.`
      }
    ]
  },
  'Multiple Months': {
    intro:
      'The calendar component can display multiple months side by side using the `numberOfMonths` prop. This is particularly useful for range selection, allowing users to see a wider date range at once and select start and end dates more easily.',
    typeDefinitions: ['numberOfMonths?: 1 | 2 | 3'],
    details: [
      {
        title: 'Options:',
        content: `• \`1\` - Display a single month (default)
• \`2\` - Display two months. They stack when there is not enough space
• \`3\` - Display three months. They stack when there is not enough space`
      }
    ]
  },
  'Error Handling': {
    intro:
      '`onError` tells you when `initValue` or `constraints` are invalid. An invalid value is not used, and the calendar keeps working. It does not run when the errors are gone. If you show them, remove the errors of `initValue` in `onChange`.',
    typeDefinitions: [
      `onError?: (errors: CalendarError[]) => void

interface CalendarError {
  type: 'normalization' | 'validation'
  field: string
  value: unknown
  message: string
}`
    ],
    details: [
      {
        title: 'Error Types:',
        content: `• \`normalization\` - The value cannot be read as a date, such as "not-a-date" or 30 February.
• \`validation\` - The date exists, but your \`constraints\` do not allow it, or a range or week is not possible.`
      },
      {
        title: 'Error Object Properties:',
        content: `• \`type\` - The type of error: 'normalization' or 'validation'
• \`field\` - The field name where the error occurred (e.g., 'initValue', 'initValue.from', 'initValue[0]', 'constraints.minDate', 'constraints.maxDate', 'constraints.disabledDates[0]')
• \`value\` - The original value that caused the error
• \`message\` - A human-readable error message describing what went wrong`
      },
      {
        title: 'When Errors Are Triggered:',
        content: `• Invalid \`initValue\` format (e.g., malformed date strings, invalid objects)
• Invalid \`constraints\` values (e.g., invalid minDate/maxDate, malformed disabledDates)
• Invalid date values in range selections (invalid 'from' or 'to' values)
• Invalid date values in multi-date selections (invalid array elements)
• Dates that don't exist in the calendar system (e.g., February 30th)`
      },
      {
        title: 'Best Practices:',
        content: `• Add \`onError\` when the date comes from outside your app, such as an API or a URL
• Log errors to your error tracking service for debugging
• Display user-friendly error messages when validation fails
• Validate user input before passing it to the calendar component`
      }
    ]
  }
}
