/**
 * Content definitions for types documentation sections.
 * Used to render types documentation content in a structured way.
 */

export interface TypeSubSection {
  id: string
  title: string
  description: string
  interfaceCode?: string
  exampleCode?: string
  exampleTitle?: string
  note?: string
  noteVariant?: 'warning' | 'info'
}

export interface TypeSection {
  id: string
  title: string
  description: string
  interfaceCode?: string
  exampleCode?: string
  exampleTitle?: string
  usageCode?: string
  usageTitle?: string
  note?: string
  noteVariant?: 'warning' | 'info'
  link?: {
    href: string
    text: string
  }
  linkSuffix?: string
  subSections?: TypeSubSection[]
}

export const typesContent = {
  intro: {
    title: 'Data Types',
    description:
      'React Calendar DateTime Picker uses specific data structures to represent dates and date selections. Understanding these types is essential for working with the library effectively.',
    important:
      'The library stores dates as `Day` objects, not strings or JavaScript `Date` objects, because `Day` objects provide better type safety, easier manipulation, and consistent behavior across different calendar systems (Gregorian and Jalali). The formatted string you see in the input field is only for display purposes.'
  },
  sections: [
    {
      id: 'calendarsystem',
      title: 'CalendarSystem',
      description:
        'The `CalendarSystem` type is what you pass to the `calendarSystem` prop in `DtPicker` and `DtCalendar`. It accepts the full names or convenient shorthand aliases.',
      interfaceCode: `type CalendarSystem = 'gregorian' | 'jalali' | 'ge' | 'ja'

// Full names:
// 'gregorian' - Gregorian calendar
// 'jalali' - Jalali calendar (Persian)

// Shorthand aliases:
// 'ge' - Alias for 'gregorian'
// 'ja' - Alias for 'jalali'`,
      usageTitle: 'Example Usage',
      usageCode: `// All of these are valid:
<DtPicker calendarSystem="gregorian" onChange={setDate} />
<DtPicker calendarSystem="ge" onChange={setDate} />
<DtPicker calendarSystem="jalali" onChange={setDate} />
<DtPicker calendarSystem="ja" onChange={setDate} />

<DtCalendar calendarSystem="gregorian" onChange={setDate} />
<DtCalendar calendarSystem="ge" onChange={setDate} />
<DtCalendar calendarSystem="jalali" onChange={setDate} />
<DtCalendar calendarSystem="ja" onChange={setDate} />`,
      note: "`'ge'` and `'ja'` are short names for the same calendars."
    },
    {
      id: 'calendarlocale',
      title: 'CalendarLocale',
      description:
        'The calendar in the utility functions, such as `getToday`. It only has the full names. Despite its name, it is about the calendar and not the language.',
      interfaceCode: `type CalendarLocale = 'gregorian' | 'jalali'`
    },
    {
      id: 'calendartype',
      title: 'CalendarType',
      description:
        'The `CalendarType` type determines the selection behavior of the calendar component. It specifies how users can interact with the calendar and what format the `onChange` callback will receive.',
      interfaceCode: `type CalendarType = 'single' | 'range' | 'multi' | 'week'`,
      exampleTitle: 'Selection Types',
      exampleCode: `// Single date selection (default)
// Returns: Day | null
<DtCalendar type="single" onChange={(date) => {
  // date is a Day object or null
}} />

// Date range selection
// Returns: Range | null
<DtCalendar type="range" onChange={(range) => {
  // range is { from: Day, to: Day | null } or null
  // to is null after the first click
}} />

// Multiple dates selection
// Returns: Day[] | null
<DtCalendar type="multi" onChange={(dates) => {
  // dates is an array of Day objects or null
}} />

// Week selection
// Returns: Range | null
<DtCalendar type="week" onChange={(week) => {
  // week is { from: Day, to: Day } representing the selected week or null
}} />`,
      note: 'Each selection type returns a different value format: `single` returns a `Day` object, `range` and `week` return a `Range` object, and `multi` returns an array of `Day` objects (`Multi`).'
    },
    {
      id: 'selection-types',
      title: 'Selection Types',
      description:
        'These types represent the different data structures returned by the calendar based on the selection mode. They are the core types used throughout the library for date selection.',
      subSections: [
        {
          id: 'day',
          title: 'Day',
          description:
            'The `Day` interface represents a single date. This is the fundamental type used throughout the library.',
          interfaceCode: `interface Day {
  year: number      // Year (e.g., 2025)
  month: number     // Month (1-12, not 0-11 like JavaScript Date)
  day: number       // Day of month (1-31)
  hour?: number     // Optional: Hour (0-23) for time selection
  minute?: number   // Optional: Minute (0-59) for time selection
  fullDay?: string  // Optional: for your own text, the calendar does not use it
}`,
          exampleTitle: 'Example',
          exampleCode: `// December 2, 2025 at 3:30 PM
const date: Day = {
  year: 2025,
  month: 12,
  day: 2,
  hour: 15,
  minute: 30
}

// Date without time
const dateOnly: Day = {
  year: 2025,
  month: 12,
  day: 2
}`,
          note: "Unlike JavaScript's `Date` object where months are 0-indexed (0-11), the `Day` interface uses 1-indexed months (1-12), which is more intuitive.",
          noteVariant: 'warning'
        },
        {
          id: 'range',
          title: 'Range',
          description:
            'The `Range` interface represents a date range with a start and end date. Used for range selection type.',
          interfaceCode: `interface Range {
  from: Day  // Start date (inclusive)
  to: Day | null  // End date (inclusive), null while only the start is picked
}`,
          exampleTitle: 'Example',
          exampleCode: `const dateRange: Range = {
  from: { year: 2025, month: 12, day: 1 },
  to: { year: 2025, month: 12, day: 15 }
}`
        },
        {
          id: 'multi',
          title: 'Multi',
          description:
            "The `Multi` type represents multiple selected dates. It's an array of `Day` objects. Used for multiple date selection type.",
          interfaceCode: `type Multi = Day[]`,
          exampleTitle: 'Example',
          exampleCode: `const multipleDates: Multi = [
  { year: 2025, month: 12, day: 1 },
  { year: 2025, month: 12, day: 5 },
  { year: 2025, month: 12, day: 10 },
  { year: 2025, month: 12, day: 15 }
]`
        },
        {
          id: 'week',
          title: 'Week',
          description:
            'The `Week` interface represents a week selection with start and end dates. Used for week selection type.',
          interfaceCode: `interface Week {
  from: Day  // Start date of the week
  to: Day    // End date of the week
}`,
          exampleTitle: 'Example',
          exampleCode: `const week: Week = {
  from: { year: 2025, month: 12, day: 1 },   // Monday, with weekStart={1}
  to: { year: 2025, month: 12, day: 7 }     // Sunday
}`
        },
        {
          id: 'rangedate',
          title: 'RangeDate',
          description:
            'A range or week as JavaScript dates. It is the second parameter of `onChange`.',
          interfaceCode: `interface RangeDate {
  from: Date
  to: Date | null  // null while only the start is picked
}`
        }
      ]
    },
    {
      id: 'dateinput',
      title: 'DateInput',
      description:
        'The `DateInput` type represents a flexible date input that can accept various date formats. It is used as a building block for other types like `InitValueInput` and `CalendarConstraintsInput`.',
      interfaceCode: `type DateInput = Day | Date | string | number

// Accepted formats:
// - Day object: { year: 2025, month: 12, day: 25 }
// - JavaScript Date object: new Date(2025, 11, 25)
// - Date string: "2025-12-25" or "12/25/2025"
// - Timestamp number: 1766664000000`,
      exampleTitle: 'Examples',
      exampleCode: `// All of these are valid DateInput values:
const dayObject: DateInput = { year: 2025, month: 12, day: 25 }
const jsDate: DateInput = new Date(2025, 11, 25)
const dateString: DateInput = "2025-12-25"
const timestamp: DateInput = 1766664000000`
    },
    {
      id: 'initvalueinput',
      title: 'InitValueInput',
      description:
        'The `InitValueInput` type represents the initial value that can be passed to `DtPicker` and `DtCalendar` components via the `initValue` prop. It accepts various formats depending on the selection type (single, range, multi, or week).',
      interfaceCode: `type InitValueInput =
  | DateInput
  | { from: DateInput; to: DateInput | null }
  | DateInput[]
  | null

// Format depends on the 'type' prop:
// - 'single': DateInput | null
// - 'range': { from: DateInput; to: DateInput | null } | null (to is null while only the start is picked)
// - 'week': any date of the week, or { from: DateInput; to: DateInput } | null (less than 7 days become a full week)
// - 'multi': DateInput[] | null`,
      exampleTitle: 'Examples',
      exampleCode: `// Single date selection
<DtCalendar 
  type="single" 
  initValue={{ year: 2025, month: 12, day: 25 }} 
/>

// Range selection
<DtCalendar 
  type="range" 
  initValue={{
    from: { year: 2025, month: 12, day: 1 },
    to: { year: 2025, month: 12, day: 25 }
  }} 
/>

// Multiple dates selection
<DtCalendar 
  type="multi" 
  initValue={[
    { year: 2025, month: 12, day: 1 },
    { year: 2025, month: 12, day: 15 },
    { year: 2025, month: 12, day: 25 }
  ]} 
/>`,
      usageTitle: 'Using null as Initial Value',
      usageCode: `import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day, Range, Multi } from 'react-calendar-datetime-picker'

// Single date selection - must type the state when using null
const [date, setDate] = useState<Day | null>(null)

// Range selection - must type the state when using null
const [range, setRange] = useState<Range | null>(null)

// Multiple dates selection - must type the state when using null
const [dates, setDates] = useState<Multi | null>(null)`,
      note: 'You can pass any of these formats. `onChange` always gives you `Day` objects. When using `null` as the initial value with `useState`, you must explicitly type the state variable (e.g., `useState<Day | null>(null)`) because TypeScript cannot infer the type from `null` alone.'
    },
    {
      id: 'calendarconstraintsinput',
      title: 'CalendarConstraintsInput',
      description:
        'The `CalendarConstraintsInput` interface defines date constraints that can be passed to the `constraints` prop. It allows you to restrict which dates can be selected by setting minimum/maximum dates, disabling specific dates, or providing a custom function to determine if a date should be disabled.',
      interfaceCode: `interface CalendarConstraintsInput {
  maxDate?: DateInput      // Maximum selectable date
  minDate?: DateInput      // Minimum selectable date
  disabledDates?: DateInput[]  // Array of dates that should be disabled
  isDateDisabled?: (date: Day) => boolean  // Custom function to check if a date should be disabled
}`,
      exampleTitle: 'Examples',
      exampleCode: `// Using Date objects
<DtCalendar 
  constraints={{
    minDate: new Date(),            // today
    maxDate: new Date(2030, 11, 31) // December 31, 2030
  }}
/>

// Using Day objects
<DtCalendar 
  constraints={{
    minDate: { year: 2020, month: 1, day: 1 },
    maxDate: { year: 2030, month: 12, day: 31 },
    disabledDates: [
      { year: 2025, month: 12, day: 25 },  // Christmas
      { year: 2025, month: 1, day: 1 }     // New Year
    ]
  }}
/>

// Using custom function
<DtCalendar 
  constraints={{
    isDateDisabled: (date: Day) => {
      // Disable weekends in the Gregorian calendar.
      // For Jalali, convert the date with jalaliToGregorian first.
      const dayOfWeek = new Date(date.year, date.month - 1, date.day).getDay()
      return dayOfWeek === 0 || dayOfWeek === 6
    }
  }}
/>`,
      note: 'You can use any of the date formats above. The `isDateDisabled` function receives a `Day` object and should return `true` if the date should be disabled.'
    },
    {
      id: 'calendarerror',
      title: 'CalendarError',
      description:
        'What `onError` gives you: a list with one `CalendarError` for each problem in `initValue` or `constraints`.',
      interfaceCode: `interface CalendarError {
  type: 'normalization' | 'validation'
  field: string    // Where the problem is, such as 'initValue' or 'constraints.minDate'
  value: unknown   // The value you passed
  message: string  // What is wrong, in English
}

// 'normalization' - The value cannot be read as a date, such as 30 February
// 'validation'    - The date exists, but it is not allowed`,
      exampleTitle: 'Example',
      exampleCode: `import { DtCalendar } from 'react-calendar-datetime-picker'
import type { CalendarError } from 'react-calendar-datetime-picker'

function logErrors(errors: CalendarError[]) {
  errors.forEach((error) => console.log(error.field, error.message))
}

function App() {
  return <DtCalendar initValue="not-a-date" onError={logErrors} />
}`,
      note: 'See all cases in the',
      link: {
        href: '/examples#error-handling',
        text: 'Error Handling'
      },
      linkSuffix: 'examples.'
    },
    {
      id: 'calendarcustomization',
      title: 'CalendarCustomization',
      description:
        'The `CalendarCustomization` interface allows you to customize various aspects of the calendar appearance and behavior, including CSS classes, icons, labels, and translations.',
      interfaceCode: `interface CalendarCustomization {
  classes?: CalendarClasses
  icons?: CalendarIcons
  labels?: CalendarLabels
  translations?: CalendarTranslationsInput
}

interface CalendarClasses {
  header?: string
  days?: string
  months?: string
  years?: string
}

interface CalendarIcons {
  next?: React.ComponentType<{ className?: string }>
  previous?: React.ComponentType<{ className?: string }>
  calendar?: React.ComponentType<{ className?: string }>
}

// Short way for the titles of the two navigation buttons.
// For all other texts use translations.
interface CalendarLabels {
  nextMonth?: string
  previousMonth?: string
}`,
      exampleTitle: 'Example Usage',
      exampleCode: `import { DtPicker, DtCalendar } from 'react-calendar-datetime-picker'

// Custom icons
const CustomPrevIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 5L5 10L10 15" />
  </svg>
)

const CustomNextIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="currentColor">
    <path d="M10 5L15 10L10 15" />
  </svg>
)

const CustomTriggerIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9 5v4l3 2" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

function App() {
  return (
    <>
      <DtCalendar
        customization={{
          classes: {
            header: 'my-custom-header',
            days: 'my-custom-days'
          },
          icons: {
            previous: CustomPrevIcon,
            next: CustomNextIcon
          },
          labels: {
            nextMonth: 'Next',
            previousMonth: 'Previous'
          }
        }}
      />

      {/* The calendar icon is only for DtPicker */}
      <DtPicker
        customization={{
          icons: {
            calendar: CustomTriggerIcon
          }
        }}
      />
    </>
  )
}`,
      note: 'The `calendar` icon in `CalendarIcons` only works for `DtPicker` components, not `DtCalendar`. For more customization examples, see the',
      link: {
        href: '/customization',
        text: 'Customization'
      },
      linkSuffix: 'documentation.'
    },
    {
      id: 'calendartranslationsinput',
      title: 'CalendarTranslationsInput',
      description:
        'The type of `translations` in the `customization` prop. It has the same texts as `CalendarTranslations`, but all of them are optional. Missing texts come from the language of the calendar.',
      interfaceCode: `interface CalendarTranslationsInput {
  months?: string[]             // 12 names
  weekdays?: string[]           // 7 names, starting with Sunday
  direction?: 'ltr' | 'rtl'
  numbers?: 'latin' | 'persian'
  labels?: Partial<CalendarTranslations['labels']>
  presetRanges?: Partial<CalendarTranslations['presetRanges']>
}`,
      exampleTitle: 'Example',
      exampleCode: `import { DtCalendar } from 'react-calendar-datetime-picker'
import type { CalendarTranslationsInput } from 'react-calendar-datetime-picker'

const translations: CalendarTranslationsInput = {
  labels: { today: 'Go to today' }
}

function App() {
  return <DtCalendar todayBtn customization={{ translations }} />
}`,
      note: '`jalaliMonths` is only for your own language object in the `locale` prop. All texts are in the',
      link: {
        href: '/internationalization#translation-customization',
        text: 'Internationalization'
      },
      linkSuffix: 'documentation.'
    },
    {
      id: 'presetrangesconfig',
      title: 'PresetRangesConfig',
      description:
        "The `PresetRangesConfig` interface configures preset date range buttons that appear in the calendar footer when `type='range'`. These buttons allow users to quickly select common date ranges.",
      interfaceCode: `interface PresetRangesConfig {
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
}`,
      exampleTitle: 'Example',
      exampleCode: `import { DtCalendar, getToday, subtractDays } from 'react-calendar-datetime-picker'
import type { PresetRangesConfig } from 'react-calendar-datetime-picker'

const today = getToday('gregorian')
const presetRanges: PresetRangesConfig = {
  yesterday: true,
  last7days: true,
  last30days: true,
  thisMonth: true,
  lastMonth: true,
  custom: [
    {
      label: 'Last 14 days',
      range: {
        from: subtractDays(today, 13, 'gregorian'),
        to: today
      }
    }
  ]
}

function App() {
  return <DtCalendar type="range" presetRanges={presetRanges} />
}`,
      note: "Preset ranges are only available when `type='range'`. To customize the labels of preset range buttons, see the",
      link: {
        href: '/internationalization#preset-ranges',
        text: 'Internationalization'
      },
      linkSuffix: 'documentation.'
    },
    {
      id: 'locale',
      title: 'Locale',
      description:
        'The `locale` prop specifies the user interface language and text direction for the calendar. English and Persian are built in, and other languages have their own import. Each locale determines both the language of labels and the number system (Latin vs Persian numerals).',
      interfaceCode: `type CalendarUILocale = 'en' | 'fa' | CalendarTranslations

// Built in:
// 'en' - English (Latin numerals, LTR)
// 'fa' - Persian (Persian numerals, RTL)

// To import: German, Spanish, French and Korean (Latin numerals, LTR)
import { de, es, fr, ko } from 'react-calendar-datetime-picker/locales'

<DtCalendar locale={de} />`,
      note: "The number system (Latin vs Persian numerals) is part of the language. Persian (`'fa'`) uses Persian numerals (۰-۹), and the other languages of the library use Latin numerals (0-9). Your own locale object sets them with `numbers: 'persian'` or `numbers: 'latin'`. Define your own object outside of your component, or the calendar does unnecessary work on every render. See the",
      link: {
        href: '/internationalization#locale-yourownlanguage',
        text: 'complete example'
      },
      linkSuffix: 'of your own language.'
    },
    {
      id: 'calendarliststyle',
      title: 'CalendarListStyle',
      description:
        'The `CalendarListStyle` type determines the display style for the year selection view in the calendar. It controls whether years are displayed in a grid layout or a list layout.',
      interfaceCode: `type CalendarListStyle = 'grid' | 'list'`,
      exampleTitle: 'Example Usage',
      exampleCode: `// Grid layout (default) - years displayed in a grid
<DtCalendar yearListStyle="grid" onChange={setDate} />

// List layout - years displayed in a vertical list
<DtCalendar yearListStyle="list" onChange={setDate} />`,
      note: "The `yearListStyle` prop accepts this type. The default value is `'grid'`, which displays years in a grid layout. Use `'list'` for a vertical list layout."
    },
    {
      id: 'timepickerprops',
      title: 'TimePickerProps',
      description:
        'The props that the calendar gives to `WheelTimePicker` in the `timePicker` prop. You do not have to set them.',
      interfaceCode: `interface TimePickerProps {
  columns: TimeColumn[]  // Hour, minute and, with 12 hours, AM/PM
  hour: number           // The selected hour, always 0-23
  minute: number         // The selected minute, 0-59
  onTimeChange: (hour: number, minute: number) => void // Set both at once
  label?: string         // Which time of a range or week this is
  disabled: boolean      // No date is selected yet
}

interface TimeColumn {
  name: 'hour' | 'minute' | 'ampm'
  label: string          // Accessible name, in the language of the calendar
  options: { value: number; label: string }[]
  value: number          // The selected option. For AM and PM: 0 or 1
  onChange: (value: number) => void
}`,
      exampleTitle: 'Example Usage',
      exampleCode: `import { WheelTimePicker } from 'react-calendar-datetime-picker/addons'

// Dropdowns (default)
<DtCalendar withTime onChange={setDate} />

// Wheels
<DtCalendar withTime timePicker={WheelTimePicker} onChange={setDate} />`,
      note: 'The `timePicker` prop has no effect without `withTime`. It only accepts `WheelTimePicker`: your own components are not supported.'
    },
    {
      id: 'other-types',
      title: 'Other Types',
      description:
        'The package also exports these types. You do not need them for the props of the calendar, but you can use them in your own code.',
      subSections: [
        {
          id: 'validationresult',
          title: 'ValidationResult',
          description:
            'What `parseAndValidateDate` and `validateDay` return. Check `success` before you use `data`.',
          interfaceCode: `interface ValidationResult<T> {
  success: boolean
  data?: T  // Only when success is true
  error?: { code: string; message: string; details?: unknown }
}`,
          exampleTitle: 'Example',
          exampleCode: `import { parseAndValidateDate } from 'react-calendar-datetime-picker'

const result = parseAndValidateDate('2025-12-25', 'gregorian')

if (result.success) {
  console.log(result.data) // { year: 2025, month: 12, day: 25 }
} else {
  console.log(result.error?.message)
}`
        },
        {
          id: 'calendarconstraints',
          title: 'CalendarConstraints',
          description:
            'The same as `CalendarConstraintsInput`, but every date is a `Day`. For the `constraints` prop, use `CalendarConstraintsInput`.',
          interfaceCode: `interface CalendarConstraints {
  maxDate?: Day
  minDate?: Day
  disabledDates?: Day[]
  isDateDisabled?: (date: Day) => boolean
}`
        },
        {
          id: 'time',
          title: 'Time',
          description: 'A time without a date.',
          interfaceCode: `interface Time {
  hour: number    // 0-23
  minute: number  // 0-59
}`
        },
        {
          id: 'timerange',
          title: 'TimeRange',
          description: 'A start and an end time.',
          interfaceCode: `interface TimeRange {
  from: Time
  to: Time
}`
        },
        {
          id: 'presetrangetype',
          title: 'PresetRangeType',
          description:
            'The names of the built-in buttons in `PresetRangesConfig`.',
          interfaceCode: `type PresetRangeType =
  | 'yesterday'
  | 'last7days'
  | 'last30days'
  | 'thisMonth'
  | 'lastMonth'`
        },
        {
          id: 'normalizationresult',
          title: 'NormalizationResult',
          description:
            'A converted value together with its errors. The functions of the package do not return it: `parseAndValidateDate` and `validateDay` return a `ValidationResult`.',
          interfaceCode: `interface NormalizationResult<T> {
  value: T | null          // null if the value cannot be converted
  errors: CalendarError[]
}`
        }
      ]
    }
  ] as TypeSection[],
  typeSafety: {
    title: 'Type Safety',
    description:
      "The library is fully typed with TypeScript, so you'll get type checking and autocomplete support:",
    code: `import { useState } from 'react'
import { DtPicker } from 'react-calendar-datetime-picker'
import type { Day } from 'react-calendar-datetime-picker'

function App() {
  const [date, setDate] = useState<Day | null>(null)

  return <DtPicker onChange={setDate} />
}

// TypeScript will ensure 'date' is always a Day object or null`
  },
  nextSteps: {
    title: 'Next Steps',
    items: [
      {
        href: '/getting-started',
        text: 'Learn how to use these types in the Quick Start',
        description: 'guide'
      },
      {
        href: '/examples',
        text: 'See interactive examples',
        description: 'demonstrating these types in action'
      },
      {
        href: '/api-reference',
        text: 'Check the API Reference',
        description: 'for all props'
      }
    ]
  }
}
