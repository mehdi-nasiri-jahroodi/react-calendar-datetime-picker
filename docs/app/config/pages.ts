import type { Metadata } from 'next'

export const SITE_URL =
  'https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker'

/**
 * Title and description of every page, in reading order.
 * Used for the page metadata, the sitemap and llms.txt.
 */
export const pages = {
  '/': {
    title: 'React Calendar DateTime Picker: Gregorian and Jalali (Persian)',
    description:
      'A React date picker, date range picker and time picker with Gregorian and Jalali (Persian, Shamsi) calendars. Six languages, right to left, TypeScript.'
  },
  '/installation': {
    title: 'Installation',
    description:
      'Install the React date picker with npm, yarn or pnpm, and import its styles.'
  },
  '/getting-started': {
    title: 'Quick Start',
    description:
      'Add a date picker to your React app in two steps: install the package and copy one working example.'
  },
  '/understanding-date-values': {
    title: 'Dates and onChange',
    description:
      'What onChange gives you for a single date, a range, a week or multiple dates: the Day object, the JavaScript Date and the formatted text.'
  },
  '/common-tasks': {
    title: 'Common Tasks: Forms, Next.js and APIs',
    description:
      'How to reset the date, use the picker in a form or with Next.js, send dates to an API, and convert Jalali dates to Gregorian.'
  },
  '/examples': {
    title: 'React Date Picker Examples',
    description:
      'Live React examples with code: date range picker, date and time picker, multiple dates, week picker, Jalali calendar, disabled dates and preset ranges.'
  },
  '/api-reference': {
    title: 'API Reference: Props of DtPicker and DtCalendar',
    description:
      'All props of the DtPicker and DtCalendar components with their types and default values.'
  },
  '/types': {
    title: 'TypeScript Types',
    description:
      'The TypeScript types of the date picker, such as Day, Range, Multi and InitValueInput, with examples.'
  },
  '/customization': {
    title: 'Customization: Themes, CSS Variables and Icons',
    description:
      'Change the look of the React date picker: dark theme, CSS variables, your own classes and icons, and your own button to open it.'
  },
  '/internationalization': {
    title: 'Languages and Jalali (Persian) Calendar',
    description:
      'Use the date picker in English, Persian, German, Spanish, French or Korean, with the Gregorian or Jalali calendar, and change every text.'
  },
  '/utilities': {
    title: 'Date Functions: Jalali and Gregorian',
    description:
      'Functions to convert Jalali dates to Gregorian and back, and to compare, change and format dates.'
  },
  '/accessibility': {
    title: 'Accessibility and Keyboard',
    description:
      'Keyboard shortcuts, ARIA attributes, focus and right-to-left support of the React date picker.'
  },
  '/migration': {
    title: 'Migration Guide',
    description:
      'How to update from version 1, what changed, and which new features you get.'
  },
  '/playground': {
    title: 'Playground',
    description:
      'Try the React date picker in your browser. Change the code and see the result.'
  }
} satisfies Record<string, { title: string; description: string }>

export type PagePath = keyof typeof pages

export const pageMetadata = (path: PagePath): Metadata => ({
  ...pages[path],
  alternates: {
    canonical: `${SITE_URL}${path === '/' ? '' : path}/`,
    // Written by scripts/generate-llms.mjs
    ...(path !== '/' &&
      path !== '/playground' && {
        types: { 'text/markdown': `${SITE_URL}${path}.md` }
      })
  }
})
