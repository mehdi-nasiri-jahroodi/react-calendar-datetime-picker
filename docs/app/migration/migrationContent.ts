/**
 * Content of the migration guide.
 * Text between backticks is shown as code.
 */

interface RenamedProp {
  old: string
  new: string
}

export const migrationContent = {
  title: 'Migration Guide',
  intro:
    'How to move from version 1 to version 2, and what changes when you already use 2.0.0.',

  whatsNew: {
    title: "What's new in version 2",
    items: [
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
        text: 'Many more functions to compare, change and convert dates. Version 1 only had `convertToFa` and `convertToEn`, which are removed in version 3. See "From 2.0.0" below.',
        href: '/utilities'
      }
    ]
  },

  fromV1: {
    title: 'From version 1',

    steps: [
      {
        title: '1. Update the package',
        description: 'Version 2 needs React 18 or newer.',
        code: 'npm install react-calendar-datetime-picker@latest',
        language: 'bash'
      },
      {
        title: '2. Change the style import',
        code: `// Version 1
import 'react-calendar-datetime-picker/dist/style.css'

// Version 2
import 'react-calendar-datetime-picker/style.css'`,
        language: 'tsx'
      },
      {
        title: '3. Replace local',
        description:
          'The calendar and the language are now two props. `calendarSystem="jalali"` uses Persian text by default.',
        code: `// Version 1
<DtPicker local="fa" onChange={setDate} />

// Version 2
<DtPicker calendarSystem="jalali" onChange={setDate} />

// New: Jalali calendar in English
<DtPicker calendarSystem="jalali" locale="en" onChange={setDate} />`,
        language: 'tsx'
      },
      {
        title: '4. Move the date limits into constraints',
        code: `// Version 1
<DtPicker minDate={minDate} maxDate={maxDate} disabledDates={dates} onChange={setDate} />

// Version 2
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

// Version 2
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
      'These props have no replacement: `onCalenderShow`, `onCalenderHide`, `clockLabel`, `clearBtnClass` and `timeClass`.',
    unchanged:
      '`calenderModalClass` keeps its name, including the spelling. So does `onCalenderChange`, but only on `DtCalendar`. On `DtPicker` it no longer exists: use `onChange`.'
  },

  after200: {
    title: 'From 2.0.0',
    intro: 'These changes come with version 3.',
    changes: [
      'German, Spanish, French and Korean are not built in anymore. Instead of `locale="de"`, use `locale={de}` with `import { de } from "react-calendar-datetime-picker/locales"`. English and Persian do not change.',
      'The type `CalendarUILocale` is not only strings anymore: it is `"en"`, `"fa"` or an object. If your app stores a language code such as `"de"`, find the language with your own object, such as `const languages = { en: "en", fa: "fa", de, fr } as const`, and use `locale={languages[code]}`. `Record<CalendarUILocale, ...>` does not work anymore, so use your own type for the codes.',
      '`convertToJalali` and `convertToGregorian` are removed. Use `gregorianToJalali` and `jalaliToGregorian`, which do exactly the same.',
      '`convertToFa` and `convertToEn` are removed. Use `dayToString(gregorianToJalali(date))` and `dayToString(jalaliToGregorian(date))`. `dayToString` also takes the divider, such as `"-"`.',
      '`getDifferenceInYears` counts only full years, also when the first date is the earlier one. For example, from one day to the next it gives `0` instead of `-1`.',
      'The JavaScript dates in `onChange` are in local time. If you read them with `toISOString()` or `getUTCDate()`, use the `Day` object or `getDate()` instead.',
      'In the type `RangeDate`, `from` is always a `Date` and not `null`, so the JavaScript dates of a range can be used as `initValue`. If your state starts as `{ from: null, to: null }`, use `null` instead.',
      'Date strings in `initValue` are read as local days. They are also read with your `dateFormat`. Strings without a clear order are not guessed, but reported by `onError`.',
      'An `initValue` outside your `constraints` is reported by `onError`.',
      '`isRequired` now stops a form from being submitted without a date.',
      '`autoClose` is off by default when you use `withTime`.',
      'In right-to-left calendars, `Ctrl` + left goes to the next month and `Ctrl` + right to the previous one, like the arrow keys for days. It was the other way around.',
      'A week that contains a disabled day cannot be selected.',
      'With `type="week"`, `onDateSelect` gives the clicked day, not the first day of the week. For the first day, use `from` in `onChange`.',
      'The language of a Jalali calendar follows `locale`. For example, a Jalali calendar in German no longer shows Persian text.',
      'With `type="week"`, the word before the dates is in the language of `locale`, such as "Woche" in German instead of "Week". This is also in the text that `onChange` gets.',
      'The `dark` prop also changes the input of `DtPicker`.',
      'Multiple months stack when they do not fit next to each other.',
      'The library no longer changes `box-sizing` for your whole page. Check your layout if it depended on this.'
    ]
  },

  help: {
    text: 'Something does not work after the update?',
    linkText: 'Open an issue',
    href: 'https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/issues'
  }
}
