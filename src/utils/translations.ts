/**
 * Internationalization translations for calendar component
 * Refactored for better maintainability, performance, and extensibility
 */

import type {
  CalendarTranslations,
  CalendarTranslationsInput,
  CalendarUILocale
} from '../types/calendar'

// ============================================================================
// TRANSLATION CONSTANTS
// ============================================================================

/**
 * Month names - Gregorian
 */
export const gregorianMonths = {
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ],
  fa: [
    'ژانویه',
    'فوریه',
    'مارس',
    'آوریل',
    'مه',
    'ژوئن',
    'ژوئیه',
    'اوت',
    'سپتامبر',
    'اکتبر',
    'نوامبر',
    'دسامبر'
  ]
}

/**
 * Month names - Jalali/Persian
 */
export const jalaliMonths = {
  fa: [
    'فروردین',
    'اردیبهشت',
    'خرداد',
    'تیر',
    'مرداد',
    'شهریور',
    'مهر',
    'آبان',
    'آذر',
    'دی',
    'بهمن',
    'اسفند'
  ],
  en: [
    'Farvardin',
    'Ordibehesht',
    'Khordad',
    'Tir',
    'Mordad',
    'Shahrivar',
    'Mehr',
    'Aban',
    'Azar',
    'Dey',
    'Bahman',
    'Esfand'
  ]
}

/**
 * Weekday names, starting on Sunday for every locale
 */
const weekdayNames = {
  en: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
  fa: ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش']
}

/**
 * Translation labels
 */
const translationLabels = {
  en: {
    today: 'Today',
    clear: 'Clear',
    ok: 'OK',
    nextMonth: 'next',
    previousMonth: 'previous',
    selectMonth: 'Select month',
    selectYear: 'Select year',
    from: 'From',
    to: 'To',
    timeFrom: 'From',
    timeTo: 'To',
    am: 'AM',
    pm: 'PM',
    selectDate: 'Select date',
    selectDateRange: 'Select date range',
    selectMultipleDates: 'Select multiple dates',
    week: 'Week',
    selectWeek: 'Select week',
    openCalendar: 'Open calendar',
    hour: 'Hour',
    minute: 'Minute',
    amPm: 'AM/PM'
  },
  fa: {
    today: 'امروز',
    clear: 'پاک کردن',
    ok: 'تایید',
    nextMonth: 'بعدی',
    previousMonth: 'قبلی',
    selectMonth: 'انتخاب ماه',
    selectYear: 'انتخاب سال',
    from: 'از',
    to: 'تا',
    timeFrom: 'از',
    timeTo: 'تا',
    am: 'ق.ظ',
    pm: 'ب.ظ',
    selectDate: 'انتخاب تاریخ',
    selectDateRange: 'انتخاب بازه تاریخ',
    selectMultipleDates: 'انتخاب چند تاریخ',
    week: 'هفته',
    selectWeek: 'انتخاب هفته',
    openCalendar: 'باز کردن تقویم',
    hour: 'ساعت',
    minute: 'دقیقه',
    amPm: 'ق.ظ/ب.ظ'
  }
}

/**
 * Preset ranges translation
 */
const presetRangesLabels = {
  en: {
    yesterday: 'Yesterday',
    last7days: 'Last 7 days',
    last30days: 'Last 30 days',
    thisMonth: 'This month',
    lastMonth: 'Last month'
  },
  fa: {
    yesterday: 'دیروز',
    last7days: '۷ روز گذشته',
    last30days: '۳۰ روز گذشته',
    thisMonth: 'این ماه',
    lastMonth: 'ماه گذشته'
  }
}

// ============================================================================
// BUILT-IN LANGUAGES
// ============================================================================

/**
 * English translations (default)
 */
export const enTranslations: CalendarTranslations = {
  months: gregorianMonths.en,
  weekdays: weekdayNames.en,
  direction: 'ltr',
  numbers: 'latin',
  labels: translationLabels.en,
  presetRanges: presetRangesLabels.en
}

/**
 * Persian/Farsi translations. Built in, because it is the default of the
 * Jalali calendar. Other languages are in src/locales, with their own imports.
 */
export const faTranslations: CalendarTranslations = {
  months: jalaliMonths.fa,
  weekdays: weekdayNames.fa,
  direction: 'rtl',
  numbers: 'persian',
  labels: translationLabels.fa,
  presetRanges: presetRangesLabels.fa
}

/**
 * English transliterations of Jalali month names
 */
export const jalaliEnglishMonths: string[] = [...jalaliMonths.en]

/**
 * Persian translations of Gregorian month names
 */
export const gregorianPersianMonths: string[] = [...gregorianMonths.fa]

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

const warnedLocales = new Set<string>()

/**
 * Get translations for a specific locale
 * @param locale - 'en', 'fa' or a language from react-calendar-datetime-picker/locales
 * @returns The translation object for the locale, defaults to English if not found
 */
export function getTranslations(
  locale: CalendarUILocale = 'en'
): CalendarTranslations {
  if (typeof locale === 'object') return locale
  if (locale === 'fa') return faTranslations
  if (locale !== 'en' && !warnedLocales.has(locale)) {
    warnedLocales.add(locale)
    // With globalThis, because the build removes calls that start with console
    globalThis.console.warn(
      `[react-calendar-datetime-picker] locale="${locale}" is not built in. ${
        /^(de|es|fr|ko)$/.test(locale)
          ? `Import the language and pass it: import { ${locale} } from 'react-calendar-datetime-picker/locales', then locale={${locale}}`
          : 'Pass an object with your own texts instead'
      }`
    )
  }
  return enTranslations
}

/**
 * Get effective locale based on provided locale and calendar system
 * If locale is provided, returns it. Otherwise, defaults based on calendar system:
 * - Jalali calendar defaults to 'fa' (Persian)
 * - Gregorian calendar defaults to 'en' (English)
 * @param locale - The provided locale (optional)
 * @param calendarSystem - The calendar system ('gregorian' or 'jalali')
 * @returns The effective locale to use
 */
export function getEffectiveLocale(
  locale: CalendarUILocale | undefined,
  calendarSystem: 'gregorian' | 'jalali'
): CalendarUILocale {
  if (locale) {
    return locale
  }
  return calendarSystem === 'jalali' ? 'fa' : 'en'
}

/**
 * Get month names based on calendar system and locale
 * @param calendarSystem - The calendar system ('gregorian' or 'jalali')
 * @param locale - The locale (optional, defaults to 'en' for gregorian, 'fa' for jalali)
 * @returns Array of month names for the calendar system
 */
export function getMonthNamesByCalendarSystem(
  calendarSystem: 'gregorian' | 'jalali',
  locale?: CalendarUILocale
): string[] {
  if (calendarSystem === 'jalali') {
    if (!locale || locale === 'fa') return [...jalaliMonths.fa]
    // Other languages use Latin letters, unless they have their own names
    return [...(getTranslations(locale).jalaliMonths ?? jalaliMonths.en)]
  }
  if (locale === 'fa') return [...gregorianMonths.fa]
  return [...(getTranslations(locale).months ?? gregorianMonths.en)]
}

/**
 * Merge texts, the last one wins. Skips texts that are undefined, which a
 * spread would copy.
 */
function mergeTexts<Texts extends object>(
  base: Texts,
  ...others: (Partial<Texts> | undefined)[]
): Texts {
  const merged = { ...base }
  for (const texts of others) {
    for (const key in texts) {
      const text = texts[key]
      if (text !== undefined) merged[key] = text
    }
  }
  return merged
}

/**
 * Merge custom translations with default translations
 * @param defaultTranslations - The default translations for the locale
 * @param customTranslations - Custom translations to override defaults
 * @param locale - The locale that decides the texts, direction and numbers
 * @param calendarSystem - The calendar system to determine month names ('gregorian' or 'jalali')
 * @returns Merged translations object
 */
export function mergeTranslations(
  defaultTranslations: CalendarTranslations,
  customTranslations?: CalendarTranslationsInput,
  locale?: CalendarUILocale,
  calendarSystem?: 'gregorian' | 'jalali'
): CalendarTranslations {
  // Without locale and calendarSystem, only merge
  let defaults = defaultTranslations
  if (locale !== undefined || calendarSystem !== undefined) {
    // The locale decides the language, direction and numbers in both calendars.
    // The calendar system only decides which month names are used.
    const calendar = calendarSystem || 'gregorian'
    const effectiveLocale = getEffectiveLocale(locale, calendar)
    defaults = {
      ...getTranslations(effectiveLocale),
      months: getMonthNamesByCalendarSystem(calendar, effectiveLocale)
    }
  }

  // A language of the app itself can miss texts, and then English is shown
  const pick = <Key extends 'weekdays' | 'direction' | 'numbers'>(key: Key) =>
    customTranslations?.[key] || defaults[key] || enTranslations[key]

  return {
    months: customTranslations?.months || defaults.months,
    weekdays: pick('weekdays'),
    direction: pick('direction'),
    numbers: pick('numbers'),
    labels: mergeTexts(
      enTranslations.labels,
      defaults.labels,
      customTranslations?.labels
    ),
    presetRanges: mergeTexts(
      enTranslations.presetRanges,
      defaults.presetRanges,
      customTranslations?.presetRanges
    )
  }
}
