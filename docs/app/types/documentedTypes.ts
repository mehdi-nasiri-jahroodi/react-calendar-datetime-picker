/**
 * Every type of the package, and where the docs explain it.
 * Used for links, the search and the API reference. A test checks that no
 * exported type is missing and that every link has the definition.
 */

export interface DocumentedType {
  name: string
  href: string
  description: string
}

const TRANSLATIONS = '/internationalization#translation-customization'

export const documentedTypes: DocumentedType[] = [
  {
    name: 'CalendarSystem',
    href: '/types#calendarsystem',
    description: 'Values of the calendarSystem prop'
  },
  {
    name: 'CalendarLocale',
    href: '/types#calendarlocale',
    description: 'The calendar in the utility functions'
  },
  {
    name: 'CalendarType',
    href: '/types#calendartype',
    description: 'Values of the type prop'
  },
  {
    name: 'Day',
    href: '/types#day',
    description: 'One date, with or without a time'
  },
  { name: 'Range', href: '/types#range', description: 'A start and end date' },
  { name: 'Multi', href: '/types#multi', description: 'A list of dates' },
  { name: 'Week', href: '/types#week', description: 'A full week' },
  {
    name: 'RangeDate',
    href: '/types#rangedate',
    description: 'A range as JavaScript dates, in onChange'
  },
  {
    name: 'DateInput',
    href: '/types#dateinput',
    description: 'Everything you can pass as one date'
  },
  {
    name: 'InitValueInput',
    href: '/types#initvalueinput',
    description: 'Values of the initValue prop'
  },
  {
    name: 'CalendarConstraintsInput',
    href: '/types#calendarconstraintsinput',
    description: 'The constraints prop'
  },
  {
    name: 'CalendarError',
    href: '/types#calendarerror',
    description: 'An error in onError'
  },
  {
    name: 'CalendarCustomization',
    href: '/types#calendarcustomization',
    description: 'The customization prop'
  },
  {
    name: 'CalendarClasses',
    href: '/types#calendarcustomization',
    description: 'Your CSS classes in customization'
  },
  {
    name: 'CalendarIcons',
    href: '/types#calendarcustomization',
    description: 'Your icons in customization'
  },
  {
    name: 'CalendarLabels',
    href: '/types#calendarcustomization',
    description: 'Titles of the navigation buttons in customization'
  },
  {
    name: 'CalendarTranslationsInput',
    href: '/types#calendartranslationsinput',
    description: 'Your texts in customization'
  },
  {
    name: 'CalendarTranslations',
    href: TRANSLATIONS,
    description: 'All texts of a language'
  },
  {
    name: 'PresetRangesConfig',
    href: '/types#presetrangesconfig',
    description: 'The presetRanges prop'
  },
  {
    name: 'CustomPresetRange',
    href: '/types#presetrangesconfig',
    description: 'Your own button in presetRanges'
  },
  {
    name: 'CalendarUILocale',
    href: '/types#locale',
    description: 'Values of the locale prop'
  },
  {
    name: 'CalendarListStyle',
    href: '/types#calendarliststyle',
    description: 'Values of the yearListStyle prop'
  },
  {
    name: 'TimePickerProps',
    href: '/types#timepickerprops',
    description: 'What the calendar gives to WheelTimePicker'
  },
  {
    name: 'TimeColumn',
    href: '/types#timepickerprops',
    description: 'One wheel in TimePickerProps'
  },
  {
    name: 'ValidationResult',
    href: '/types#validationresult',
    description: 'Result of parseAndValidateDate and validateDay'
  },
  {
    name: 'CalendarConstraints',
    href: '/types#calendarconstraints',
    description: 'Constraints with only Day objects'
  },
  { name: 'Time', href: '/types#time', description: 'A time without a date' },
  {
    name: 'TimeRange',
    href: '/types#timerange',
    description: 'A start and end time'
  },
  {
    name: 'PresetRangeType',
    href: '/types#presetrangetype',
    description: 'Names of the built-in preset ranges'
  },
  {
    name: 'NormalizationResult',
    href: '/types#normalizationresult',
    description: 'A converted value with its errors'
  }
]

export const typeLinks: Record<string, string> = Object.fromEntries(
  documentedTypes.map(({ name, href }) => [name, href])
)
