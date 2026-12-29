/**
 * Content definitions for internationalization categories.
 * Used with CategoryContentDisplay component to render category descriptions.
 */

// What you get when you combine calendarSystem and locale
export const calendarAndLanguage = [
  { props: '', calendar: 'Gregorian', language: 'English' },
  {
    props: 'calendarSystem="jalali"',
    calendar: 'Jalali',
    language: 'Persian'
  },
  {
    props: 'calendarSystem="jalali" locale="en"',
    calendar: 'Jalali',
    language: 'English'
  },
  { props: 'locale="fa"', calendar: 'Gregorian', language: 'Persian' },
  { props: 'locale={de}', calendar: 'Gregorian', language: 'German' }
]

export const internationalizationContent = {
  Locale: {
    intro: `A locale determines the language and regional settings for the calendar component. When you set the \`locale\` prop, the calendar automatically adapts all UI text, including month names, weekday names, button labels, and number formatting to match the selected language. Each locale also configures the text direction (LTR or RTL) and number system (Latin or Persian numerals).`,
    details: [
      {
        title: 'Supported Locales:',
        content: `• English (en) - Default locale with Latin numbers, LTR direction, and English month/weekday names
• Persian (fa) - Persian/Farsi locale with Persian numerals, RTL direction, and Persian month/weekday names. Works with both calendar systems.
• German (de) - German locale with Latin numbers, LTR direction, and German month/weekday names
• Spanish (es) - Spanish locale with Latin numbers, LTR direction, and Spanish month/weekday names
• French (fr) - French locale with Latin numbers, LTR direction, and French month/weekday names
• Korean (ko) - Korean locale with Latin numbers, LTR direction, and Korean month/weekday names`
      }
    ],
    typeDefinitions: [
      `type CalendarUILocale = 'en' | 'fa' | CalendarTranslations

// 'en' and 'fa' are built in. Import other languages:
import { de } from 'react-calendar-datetime-picker/locales'

<DtCalendar locale={de} />`
    ]
  },
  'Translation Customization': {
    intro: `While the built-in locales provide translations for common languages, you may need to customize specific translations to match your application's requirements. You can override any part of the translations by providing a partial \`translations\` object through the \`customization\` prop. This allows you to customize specific labels, month names, or weekday names while keeping the rest of the locale defaults intact.`,
    typeDefinitions: [
      `interface CalendarTranslations {
  months: string[]
  jalaliMonths?: string[] // only for your own locale object
  weekdays: string[]
  direction: 'ltr' | 'rtl'
  numbers: 'latin' | 'persian'
  labels: {
    today: string
    clear: string
    nextMonth: string
    previousMonth: string
    selectMonth: string
    selectYear: string
    from: string
    to: string
    timeFrom: string
    timeTo: string
    am: string
    pm: string
    selectDate?: string
    selectDateRange?: string
    selectMultipleDates?: string
    week?: string
    selectWeek?: string
    openCalendar?: string
    hour?: string
    minute?: string
    amPm?: string
  }
  presetRanges: {
    yesterday: string
    last7days: string
    last30days: string
    thisMonth: string
    lastMonth: string
  }
}

// Usage in customization prop:
customization?: {
  translations?: CalendarTranslationsInput // everything is optional
}`
    ],
    details: [
      {
        title: 'Translation Properties:',
        content: `• months - Month names (12 elements, index 0-11 for months 1-12)
• weekdays - Weekday names (7 elements, always starting with Sunday, also when weekStart is set)
• direction - Text direction (Left-to-Right or Right-to-Left)
• numbers - Number system (Latin or Persian numerals)
• labels.today - Today button text
• labels.clear - Clear button text aria-label (accessibility only) - DtPicker only
• labels.nextMonth - Next month navigation button title (tooltip)
• labels.previousMonth - Previous month navigation button title (tooltip)
• labels.selectMonth - Month selection view aria-label (accessibility only)
• labels.selectYear - Year selection view aria-label (accessibility only)
• labels.from - Input field from label (for date range display in DtPicker)
• labels.to - Input field to label (for date range display in DtPicker)
• labels.timeFrom - Time selector from label (for time input in range selection)
• labels.timeTo - Time selector to label (for time input in range selection)
• labels.am - AM indicator
• labels.pm - PM indicator
• labels.selectDate - Default input placeholder and label, and single date dialog label
• labels.selectDateRange - Date range dialog aria-label (accessibility only) - DtPicker only
• labels.selectMultipleDates - Multiple dates dialog aria-label (accessibility only) - DtPicker only
• labels.week - Word before a selected week, in the input and in the text of onChange
• labels.selectWeek - Week dialog aria-label (accessibility only) - DtPicker only
• labels.openCalendar - Calendar icon button aria-label (accessibility only) - DtPicker only
• labels.hour - Hour selector aria-label (accessibility only)
• labels.minute - Minute selector aria-label (accessibility only)
• labels.amPm - AM/PM selector aria-label (accessibility only)
• presetRanges.yesterday - Yesterday preset range label
• presetRanges.last7days - Last 7 days preset range label
• presetRanges.last30days - Last 30 days preset range label
• presetRanges.thisMonth - This month preset range label
• presetRanges.lastMonth - Last month preset range label`
      },
      {
        title: 'Merging with Defaults:',
        content: `The CalendarTranslations interface defines all customizable translation properties. Every property is optional, also each single label. Missing texts come from the locale.`
      }
    ]
  }
}
