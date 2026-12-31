import { INSTALL_PACKAGE } from '../config/packageName'

/**
 * Content of the migration guide.
 * Text between backticks is shown as code.
 */

interface RenamedProp {
  old: string
  new: string
}

const INSTALL_COMMAND = `npm install ${INSTALL_PACKAGE.includes('@') ? INSTALL_PACKAGE : `${INSTALL_PACKAGE}@latest`}`

export const migrationContent = {
  title: 'Migration Guide',
  intro:
    'What is new in version 3, and how to update from version 2 or version 1.',

  whatsNew: {
    title: "What's new in version 3",
    items: [
      {
        text: 'Select the time with scrolling wheels: `timePicker={WheelTimePicker}`.',
        href: '/api-reference#timePicker'
      },
      {
        text: 'Show the Gregorian days in the Jalali calendar with `showGregorianDays`.',
        href: '/api-reference#showGregorianDays'
      },
      {
        text: 'Use your own language: `locale` also accepts an object with your texts.',
        href: '/internationalization#locales'
      },
      {
        text: 'The library has no dependencies, and your app only downloads the languages and the time wheels that you import.',
        href: '/installation'
      },
      {
        text: 'More date functions: `isSameMonth`, `isSameYear`, `isLeapYear`, `getStartOfWeek`, `getEndOfWeek` and `getDaysInRange`.',
        href: '/utilities'
      },
      {
        text: 'It works better with Next.js: the components can be used in Server Components, and prerendered pages show the correct day as today.',
        href: '/common-tasks#nextjs'
      },
      {
        text: 'Many fixes for the keyboard, screen readers and the position of the open picker.',
        href: '/accessibility'
      }
    ]
  },

  fromV2: {
    title: 'From version 2',
    intro:
      'Most apps only need the new version. Change your code if you use something from the first list, and read the other lists for changes that you may notice.',
    code: INSTALL_COMMAND,
    groups: [
      {
        title: 'Change your code',
        changes: [
          'German, Spanish, French and Korean are not built in anymore. Instead of `locale="de"`, use `locale={de}` with `import { de } from "react-calendar-datetime-picker/locales"`. With `locale="de"`, the calendar is in English and there is a warning in the console. English and Persian do not change.',
          'If your app stores a language code such as `"de"`, find the language with your own object, such as `const languages = { en: "en", fa: "fa", de, fr } as const`, and use `locale={languages[code]}`. The type of `locale` is exported as `CalendarUILocale`: `"en"`, `"fa"` or an object.',
          '`convertToJalali` and `convertToGregorian` are removed. Use `gregorianToJalali` and `jalaliToGregorian`, which do exactly the same.',
          '`convertToFa` and `convertToEn` are removed. Use `dayToString(gregorianToJalali(date))` and `dayToString(jalaliToGregorian(date))`. `dayToString` also takes the divider, such as `"-"`.'
        ]
      },
      {
        title: 'Dates',
        changes: [
          'The JavaScript dates in `onChange` are in local time. If you read them with `toISOString()` or `getUTCDate()`, use the `Day` object or `getDate()` instead.',
          'Date strings without a time, such as `"2026-12-15"`, are read as local days, in `initValue` and in `constraints`. Before, they could be the previous day west of UTC.',
          'Strings in `initValue` and `constraints` are also read with your `dateFormat`. With `DD/MM/YYYY`, `"05/12/2026"` is December 5, not May 12. Strings without a clear order are not guessed, but reported by `onError`.',
          'With the Jalali calendar, strings with a Jalali year such as `"1403/01/15"` are read as Jalali dates. Strings with a Gregorian year are converted.',
          'Dates that do not exist, such as `"2024/02/31"`, are reported by `onError`. Before, this was March 2.',
          'An `initValue` outside your `constraints` is reported by `onError`.',
          'In the JavaScript dates of a range or week, `from` is always a `Date` and never `null`. The type is exported as `RangeDate`, and the dates can be used as `initValue`. If your state starts as `{ from: null, to: null }`, use `null` instead.',
          '`addDays`, `addMonths`, `addYears` and the `subtract` functions no longer add 00:00 to a day without a time. A day with a time keeps it.',
          '`getDifferenceInYears` counts only full years, also when the first date is the earlier one. For example, from one day to the next it gives `0` instead of `-1`.',
          'Jalali dates outside the years 1179 to 1633 (about 1800 to 2255) can differ by one day from before.'
        ]
      },
      {
        title: 'Behavior',
        changes: [
          '`isRequired` now stops a form from being submitted without a date.',
          '`autoClose` is off by default when you use `withTime`. Changing the time never closes the picker.',
          'Picking another day keeps the selected time. Before, the time changed to the current time.',
          'A week that contains a disabled day cannot be selected. Preset ranges that start or end on a disabled day cannot be selected either.',
          'With `withTime`, a picked day starts at 00:00 and the end of a range is 23:59, until the user selects a time. Before, both got the current time.',
          'With `withTime`, preset ranges start at 00:00 and end at 23:59, unless a custom preset has its own times. "This month" ends at your `maxDate` when that is earlier.',
          'With `type="week"`, `onDateSelect` gives the clicked day, not the first day of the week. For the first day, use `from` in `onChange`.',
          '`onCalenderChange` of `DtCalendar` also runs without an `initValue`.',
          '`onMonthNavigate` runs once for every month that the arrow keys skip, and not at all when there is no other day to go to.',
          'In right-to-left calendars, `Ctrl` + left goes to the next month and `Ctrl` + right to the previous one, like the arrow keys for days. It was the other way around.',
          'When `type` or `calendarSystem` changes, the selection starts over.'
        ]
      },
      {
        title: 'Texts and layout',
        changes: [
          'The language of a Jalali calendar follows `locale`. For example, a Jalali calendar in German no longer shows Persian text.',
          'The default `placeholder` is in the language of `locale`. To keep the English text, set `placeholder="Select date"`.',
          'With `type="week"`, the word before the dates is in the language of `locale`, such as "Woche" in German instead of "Week". This is also in the text that `onChange` gets.',
          'With `inputId`, the input has no `aria-label` anymore, so your `<label>` gives it its name. Without a label, the name is the placeholder.',
          'The Jalali month list shows the number of every month. In right-to-left calendars, the year is on the left of the month.',
          'The `dark` prop also changes the input of `DtPicker`.',
          'Multiple months stack when they do not fit next to each other.',
          'The library no longer changes `box-sizing` for your whole page. Check your layout if it depended on this.'
        ]
      }
    ],
    oldDocs: {
      text: 'Do you stay on version 2 for now?',
      linkText: 'Version 2 docs'
    }
  },

  fromV1: {
    title: 'From version 1',
    intro:
      'You can go directly to version 3. The section "From version 2" is not for you.',

    steps: [
      {
        title: '1. Update the package',
        description: 'Version 3 needs React 18 or newer.',
        code: INSTALL_COMMAND,
        language: 'bash'
      },
      {
        title: '2. Change the style import',
        code: `// Version 1
import 'react-calendar-datetime-picker/dist/style.css'

// Version 3
import 'react-calendar-datetime-picker/style.css'`,
        language: 'tsx'
      },
      {
        title: '3. Replace local',
        description:
          'The calendar and the language are now two props. `calendarSystem="jalali"` uses Persian text by default.',
        code: `// Version 1
<DtPicker local="fa" onChange={setDate} />

// Version 3
<DtPicker calendarSystem="jalali" onChange={setDate} />

// New: Jalali calendar in English
<DtPicker calendarSystem="jalali" locale="en" onChange={setDate} />`,
        language: 'tsx'
      },
      {
        title: '4. Move the date limits into constraints',
        code: `// Version 1
<DtPicker minDate={minDate} maxDate={maxDate} disabledDates={dates} onChange={setDate} />

// Version 3
<DtPicker
  constraints={{ minDate, maxDate, disabledDates: dates }}
  onChange={setDate}
/>`,
        language: 'tsx'
      },
      {
        title: '5. Move texts, icons and classes into customization',
        description: 'You only need to set what you want to change.',
        code: `// Version 1
<DtPicker
  nextMonthBtnTitle="Next month"
  NextBtnIcon={NextIcon}
  headerClass="my-header"
  onChange={setDate}
/>

// Version 3
<DtPicker
  customization={{
    translations: { labels: { nextMonth: 'Next month' } },
    icons: { next: NextIcon },
    classes: { header: 'my-header' }
  }}
  onChange={setDate}
/>`,
        language: 'tsx'
      },
      {
        title: '6. Check your own CSS',
        description:
          'Except for `.react-calendar-datetime-picker`, the class names inside the calendar are new. See Custom CSS Classes on the Customization page.'
      }
    ],

    propsTitle: 'All changed props',
    props: [
      { old: 'local="en"', new: 'calendarSystem="gregorian"' },
      { old: 'local="fa"', new: 'calendarSystem="jalali"' },
      { old: 'minDate', new: 'constraints.minDate' },
      { old: 'maxDate', new: 'constraints.maxDate' },
      { old: 'disabledDates', new: 'constraints.disabledDates' },
      { old: 'NextBtnIcon', new: 'customization.icons.next' },
      { old: 'PreviousBtnIcon', new: 'customization.icons.previous' },
      {
        old: 'nextMonthBtnTitle',
        new: 'customization.translations.labels.nextMonth'
      },
      {
        old: 'previousMonthBtnTitle',
        new: 'customization.translations.labels.previousMonth'
      },
      { old: 'fromLabel', new: 'customization.translations.labels.from' },
      { old: 'toLabel', new: 'customization.translations.labels.to' },
      {
        old: 'clockFromLabel',
        new: 'customization.translations.labels.timeFrom'
      },
      { old: 'clockToLabel', new: 'customization.translations.labels.timeTo' },
      { old: 'headerClass', new: 'customization.classes.header' },
      { old: 'daysClass', new: 'customization.classes.days' },
      { old: 'monthsClass', new: 'customization.classes.months' },
      { old: 'yearsClass', new: 'customization.classes.years' }
    ] as RenamedProp[],
    removed:
      'These props have no replacement: `onCalenderShow`, `onCalenderHide`, `clockLabel`, `clearBtnClass` and `timeClass`. The functions `convertToFa` and `convertToEn` are removed too. Use `dayToString(gregorianToJalali(date))` and `dayToString(jalaliToGregorian(date))`.',
    unchanged:
      '`calenderModalClass` keeps its name, including the spelling. So does `onCalenderChange`, but only on `DtCalendar`. On `DtPicker` it no longer exists: use `onChange`.',

    newTitle: 'New since version 1',
    newItems: [
      { text: 'Select a full week with `type="week"`.', href: '/types#week' },
      {
        text: 'The language is separate from the calendar, and there are six languages. For example, a Jalali calendar in English.',
        href: '/internationalization#locales'
      },
      {
        text: 'Buttons for common ranges, such as the last 7 days, with `presetRanges`.',
        href: '/api-reference#presetRanges'
      },
      {
        text: 'Up to three months at once with `numberOfMonths`.',
        href: '/api-reference#numberOfMonths'
      },
      {
        text: 'A dark theme with `dark`.',
        href: '/customization#themes-darktheme'
      },
      {
        text: 'Your own button or element opens the picker with `triggerElement`.',
        href: '/customization#custom-trigger-elements'
      },
      {
        text: 'Choose the first day of the week with `weekStart`.',
        href: '/api-reference#weekStart'
      },
      {
        text: 'Disable dates with your own function, `isDateDisabled`.',
        href: '/types#calendarconstraintsinput'
      },
      {
        text: '`onChange` also gives you a JavaScript `Date` and formatted text.',
        href: '/understanding-date-values'
      },
      {
        text: '`onError` tells you when a date or a limit is invalid.',
        href: '/api-reference#onError'
      },
      {
        text: 'Many more functions to compare, change and convert dates.',
        href: '/utilities'
      }
    ]
  },

  help: {
    text: 'Something does not work after the update?',
    linkText: 'Open an issue',
    href: 'https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/issues'
  }
}
