/** Tables of the page Internationalization */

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

const LTR = { direction: 'Left to right', numerals: 'Latin (123)' }

export const languages = [
  { name: 'English', locale: "'en'", ...LTR, imported: false },
  {
    name: 'Persian',
    locale: "'fa'",
    direction: 'Right to left',
    numerals: 'Persian (۱۲۳)',
    imported: false
  },
  { name: 'German', locale: 'de', ...LTR, imported: true },
  { name: 'Spanish', locale: 'es', ...LTR, imported: true },
  { name: 'French', locale: 'fr', ...LTR, imported: true },
  { name: 'Korean', locale: 'ko', ...LTR, imported: true }
]
