# Docs review 1: Is the information valid?

Checked against `main` at `46e7de3` on 2026-12-27.

**Update 2026-12-28:** the points in this file are fixed on the branch `docs/fix-accuracy`. The line numbers below are from before the fix. The checks for CI in the last section are in `.github/workflows/docs.yml`.

**Short answer: mostly, but not fully.** The main components, props and date formats are described correctly. But some documented functions cannot be imported, some code examples do not work when copied, and several claims are not true.

## How it was checked

| Method                              | What it covered                                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ran the components in tests         | `onChange` output, errors, labels, time in the input, preset buttons, year limits                                                                                            |
| Used a real browser                 | Opening keys, arrow keys, Home, End, Page Down, T, Ctrl + arrow                                                                                                              |
| Type-checked complete code examples | 40 examples (all that start with an import). 23 have at least one problem. One more, with React Hook Form, could not be fully checked because that package was not installed |
| Opened every docs page              | All page links and `#` links in the docs source                                                                                                                              |
| Read only                           | CSS class names, CSS variables, text claims, right-to-left arrow keys                                                                                                        |

Not checked: screen readers, color contrast, and the content of `docs-dev/`.

Paths below are relative to `docs/app/` unless they start with `README.md`, `src/` or `docs-dev/`.

## Fix before the release

### 1. Six documented utilities cannot be imported

`isSameMonth`, `isSameYear`, `isLeapYear`, `getStartOfWeek`, `getEndOfWeek` and `getDaysInRange` are on the Utilities page (`utilities/utilitiesContent.ts:17-120`, `:140-350`), but `src/index.ts` does not export them. The demo works only because the page imports from `src/utils` (`utilities/page.tsx:32`).

**Fix:** export them (recommended, they already work), or remove them from the page. Also make the page import from the package, so this cannot happen again.

### 2. The CSS class names are wrong

A user who copies these gets no effect (`customization/customizationContent.ts:75-87`).

| Docs                      | Real class               |
| ------------------------- | ------------------------ |
| `.calendar-days-grid`     | `.calendar-grid`         |
| `.calendar-months-view`   | `.calendar-months`       |
| `.calendar-years-view`    | `.calendar-years`        |
| `.calendar-day--selected` | `.calendar-day-selected` |
| `.calendar-day--today`    | `.calendar-day-today`    |
| `.calendar-day--disabled` | `.calendar-day-disabled` |
| `.calendar-nav-button`    | `.calendar-nav-btn`      |

### 3. Main examples do not work when copied

| Where                                                               | Problem                                                                             | Fix                                                |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------- |
| `README.md` Quick Start                                             | `useState` is not imported                                                          | Add the import                                     |
| `getting-started/gettingStartedContent.ts:129-130`                  | `minDate` is today and `maxDate` is the end of 2025, so **no date can be selected** | Use dates relative to today                        |
| `getting-started/gettingStartedContent.ts:117-121`                  | The time is **not shown in the input**, even with `HH:mm` in `dateFormat`           | Add `showTimeInput`                                |
| `understanding-date-values/understandingDateValuesContent.ts:48-49` | TypeScript errors: both values can be `undefined`                                   | Use `jsDate ?? null` and `formattedString ?? null` |

The other broken examples are in the [full list](#all-broken-examples).

### 4. The API reference is incomplete or wrong

All in `api-reference/apiReference.ts`.

| Line      | Docs                                | Code                                                                                                                                      |
| --------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| (missing) | No `locale` prop                    | Exists: `en`, `fa`, `de`, `es`, `fr`, `ko`                                                                                                |
| (missing) | No `weekStart` prop                 | Exists: `0` to `6`                                                                                                                        |
| 40        | `onChange: (date: unknown) => void` | Three parameters: value, JavaScript date, formatted string                                                                                |
| 301       | `Range.to: Day`                     | `Day \| null`. Also wrong in `types/typesContent.ts:147`                                                                                  |
| 368       | `getToday(locale?)`                 | The parameter is required. Also in `utilities/utilitiesContent.ts:27`                                                                     |
| 449       | `formatDateForInput(date, format?)` | `formatDateForInput(value, numberSystem, type, showTime?, fromLabel?, toLabel?, dateFormat?)`. Also in `utilities/utilitiesContent.ts:98` |

`examples/examplesContent.ts:93` also shows `onChange` with only one parameter.

### 5. Range `onChange` is described wrongly

`examples/examplesConfig.tsx:1084` says it "fires ONCE after both dates are selected". It fires on **both** clicks. After the first click it gives:

```ts
{ from: { year: 2025, month: 6, day: 10 }, to: null }
```

This matters: code that reads `range.to.year` will crash after the first click.

### 6. Claims that are not true

| Claim                                                        | Where                                                                                  | Reality                                                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Dark theme has "automatic detection"                         | `README.md:18`, `README.md:143`, `page.tsx:65`                                         | Only the `dark` prop exists. It does not follow the system theme                                            |
| For "web and native"                                         | `page.tsx:151`                                                                         | Web only                                                                                                    |
| There is a `DateRange` component                             | `page.tsx:244`                                                                         | It does not exist. Use `type="range"`                                                                       |
| Changes are announced with "ARIA live regions"               | `accessibility/accessibilityContent.ts:28`                                             | There are none                                                                                              |
| Space opens the calendar from the input                      | `accessibility/accessibilityContent.ts:13`, `accessibility/accessibilityConfig.tsx:21` | Only Enter does                                                                                             |
| Screen readers get the weekday                               | `accessibility/accessibilityContent.ts:43`                                             | The label is `12 June 2025`, without a weekday                                                              |
| Navigation buttons have `aria-label`                         | `accessibility/accessibilityContent.ts:35` and the table below it                      | They use `title`                                                                                            |
| "Respects system high contrast settings"                     | `accessibility/accessibilityContent.ts:119`                                            | There is no CSS for this                                                                                    |
| "WCAG 2.1 Level AA" compliant                                | `README.md:19`, `README.md:144`, `page.tsx:104`                                        | Not proven, and the points above speak against it. Say "built with accessibility in mind", or test it first |
| "In development mode, errors are also logged to the console" | `examples/examplesContent.ts:253`                                                      | The published build removes console calls                                                                   |

### 7. No migration guide

The Migration page only says it is "temporarily unavailable", but `README.md` sends users to the website for the migration guide. The hidden text also has a mistake: it says `calenderModalClass` was renamed to `calendarModalClass` (`migration/migrationContent.ts:76`). The prop is still `calenderModalClass`.

The guide should also cover the new behavior from #40, #41 and #43:

- JavaScript dates in `onChange` are now in local time
- Date strings are read more strictly
- `isRequired` now blocks the form
- `autoClose` is off by default with `withTime`
- A week that contains a disabled day cannot be selected
- Jalali calendars use Persian text by default
- The library no longer changes `box-sizing` for the whole page
- Months can stack, and `dark` also changes the input

## Fix soon

### Wrong details

| Where                                                                                                 | Docs                                                | Correct                                                                  |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------ |
| `understanding-date-values/understandingDateValuesContent.ts:83`, `:95`                               | `"from 2025/12/01 to 2025/12/15"`                   | `"From 2025/12/01 To 2025/12/15"`                                        |
| `understanding-date-values/understandingDateValuesContent.ts:108`, `:123`                             | Multiple dates are joined with `" + "`              | Joined with `,`                                                          |
| `types/typesContent.ts:197`, `:203`                                                                   | `1735084800000` is used as a 2025 date              | It is 25 December **2024**                                               |
| `types/typesContent.ts:219`                                                                           | A week `initValue` must be a range                  | A single date also works                                                 |
| `utilities/utilitiesContent.ts:385`                                                                   | `"1403/10/5"`                                       | `"1403/10/05"`                                                           |
| `internationalization/internationalizationContent.ts:13`, `internationalization/LocaleContent.tsx:32` | `fa` "Uses Jalali calendar system"                  | Language and calendar are separate. `fa` with a Gregorian calendar works |
| `README.md:17`, `README.md:138`, `page.tsx:71`                                                        | Five languages                                      | Six: Korean is missing                                                   |
| `examples/examplesContent.ts:143`                                                                     | `dateFormat` only changes the display               | It is also used to read strings in `initValue`                           |
| `examples/examplesContent.ts:115-116`                                                                 | Navigation and Today callbacks run on button clicks | They also run from the keyboard                                          |
| `getting-started/gettingStartedContent.ts:174`                                                        | "All examples are interactive"                      | The Quick Start examples are not                                         |
| `config/version.ts:4`                                                                                 | `2.0.0-beta.1`                                      | The package is `2.0.0`. The docs build updates this file                 |

### Translations

Affected files: `customization/customizationContent.ts` and `internationalization/`.

- `labels.cancel` does not exist (`customization/customizationContent.ts:223`, `:278`).
- `labels.ok` exists, but nothing uses it.
- `weekdays` must always start with **Sunday**. The docs say "first day of week", so a user with `weekStart={1}` will get wrong names.
- `timeFrom`, `timeTo`, `am` and `pm` are required in the type, but shown as optional.
- Changing only one label works in JavaScript but **fails in TypeScript**, because the type needs all labels. It is better to fix the type than the docs.

### CSS variables

- `--calendar-icon-color`, `--calendar-radius-md` and `--calendar-radius-lg` are documented but have no effect (`data/cssVariables.ts:171`, `:289`, `:296`).
- `--calendar-selected`, `--calendar-selected-text` (`accessibility/page.tsx:381-382`) and `--calendar-bg-selected` (`customization/customizationConfig.tsx:709`) do not exist.

### Types that cannot be imported

The docs show `RangeDate`, `CalendarTranslations`, `CalendarUILocale`, `CalendarClasses`, `CalendarIcons`, `CalendarLabels` and `ValidationResult`, but the package does not export them. **Fix:** export them.

### Exported but hardly documented

`convertToEn`, `convertToFa`, `parseDateString`, `normalizeInitValue`, `isValidDay`, `validateDay`, `isDateInRange`, `isDateSelectable`, `getDifferenceInMonths`, `getDifferenceInYears`. The shortcut Ctrl + Left/Right (change month) is also not documented.

### Previews that differ from their code

`components/ExampleRenderer.tsx:129-130` sets `locale="en"` when an example has no locale. So Jalali previews are in English, but the same code gives the user Persian text.

### Weekend example for Jalali

The samples that disable weekends use `new Date(date.year, date.month - 1, date.day)` (`types/typesContent.ts:298`, `examples/examplesConfig.tsx:568`). This is only right for Gregorian. For Jalali it disables the wrong days. Add a note, or convert with `jalaliToGregorian` first.

## Broken links

| Link                                           | Used in                                                    | Fix                                                     |
| ---------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------- |
| `/accessibility#keyboard`                      | `components/Sidebar.tsx:359`                               | `#keyboard-navigation`                                  |
| `/customization#preset-ranges`                 | `types/typesContent.ts:432`, `data/searchData.ts:410`      | `/internationalization#preset-ranges`                   |
| `/internationalization#preset-ranges`          | `components/CategoryContentDisplay.tsx:181`                | Use `Link`: the plain `<a>` misses the site's base path |
| `/types#time`, `#timerange`, `#calendarlocale` | `api-reference/page.tsx:17-19`, `utilities/page.tsx:43-45` | Add these sections or remove the links                  |
| `/api-reference#dtcalendar`, `#dtpicker`       | `data/searchData.ts:122`, `:130`                           | Add the sections                                        |
| 12 other `/customization#...` links            | `data/searchData.ts:220-394`                               | The page opens, but not at the right place              |
| `/migration`                                   | `data/searchData.ts:79`                                    | Hide until the page is ready                            |
| `SETUP_COMPLETE.md`, `CHANGELOG.md`            | `docs-dev/README.md:12`, `:18`                             | These files do not exist                                |

## All broken examples

Besides those in point 3.

| Example                                                                       | Problem                                                           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `examples/examplesConfig.tsx:274` Persian calendar                            | A comment between props is a syntax error                         |
| `examples/examplesConfig.tsx:1342`, `:1375`, `:1408`, `:1449` Date utilities  | `const selectedDate = // Select a date` has no value              |
| `examples/examplesConfig.tsx:649` Min and max date                            | Calls `toLocaleDateString()` on a `Day`, which crashes            |
| `examples/examplesConfig.tsx:969` Range `onChange`                            | Imports `RangeDate`, which is not exported                        |
| `examples/examplesConfig.tsx:1495` Persian RTL                                | `timeFormat` prop does not exist. Use `dateFormat` with `hh:mm A` |
| `examples/examplesConfig.tsx`: min and max date, picker errors, invalid range | Use `React.useState` without importing React                      |
| `examples/examplesConfig.tsx:498` Max date                                    | Ends in 2025, so only past dates can be selected                  |
| `customization/customizationConfig.tsx:500` Button trigger                    | `setDate` is not defined                                          |
| `customization/customizationConfig.tsx:519` React Hook Form                   | `{...field}` passes `value`, but the picker needs `initValue`     |
| `customization/customizationConfig.tsx:612` Custom icons                      | `useState` is not imported                                        |
| `customization/customizationConfig.tsx`: 9 examples with `useState(null)`     | TypeScript error. Use `useState<Day \| null>(null)`               |
| `utilities/utilitiesContent.ts:354` Range validation                          | `getToday` is not imported                                        |

## Checked and correct

- Default values of the props
- Home, End, Page Down and T keys
- Preset buttons only appear for `type="range"`
- Gregorian years run from 1900, Jalali from 1300, both to the current year + 30, and `parseAndValidateDate` returns `YEAR_OUT_OF_RANGE` outside of that
- Invalid values, such as 30 February, are reported by `onError`
- Values in the CSS variables table
- The advice not to use `toISOString()` for dates

## How to keep the docs correct

1. **Type-check the examples in CI.** This alone would have found most of the broken examples.
2. **Import only from the package** in the docs, never from `src/`. This would have found the six missing utilities.
3. **Check links in CI.**
4. **Do not write fixed years** in examples. Use dates relative to today.
