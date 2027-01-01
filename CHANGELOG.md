# Changelog

Older versions are on the [releases page](https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/releases).

## 3.0.0-beta.2

Fixes for the bugs found in 3.0.0-beta.1.

```bash
npm install react-calendar-datetime-picker@beta
```

### Fixed

- **Right-to-left pages:** a left-to-right calendar, such as an English one, no longer has mirrored arrows and the minutes before the hours
- **Several calendars on one page:** every day has its own `id`, so a screen reader reads the day of the right calendar. If your tests or styles use `#day-2026-12-9`, change it to `[id^="day-2026-12-9-"]`
- **Right-to-left picker:** the calendar opens at its input when there is not enough space on the left, and not at the other side of the screen
- **Picker with large days:** with a large `--calendar-cell-size`, the calendar stays on the screen
- **Picker on a short screen:** a calendar that is higher than the screen can be scrolled, so the time, the presets and the today button can be reached
- **Limits with `dateFormat`:** strings in `minDate`, `maxDate` and `disabledDates` are read with `dateFormat`, like `initValue`. With `DD/MM/YYYY`, `"05/12/2026"` is December 5. It was May 12, so the wrong days were disabled. A limit that can't be read is ignored and reported by `onError`
- **Shadow DOM:** the picker works in an open shadow root. Every click closed it without selecting a day
- **Range with a 12-hour time:** the end time is below the start time now. The first hour and the last AM/PM were cut off. 24-hour times do the same in a small calendar
- **`dateFormat` without the time:** the text around the time is removed too. `DD/MM/YYYY, HH:mm` showed `09/05/2026,` and `YYYY-MM-DDTHH:mm` showed `2026-05-09T`
- **Dark picker with several months:** the names of the months are light, and not dark on dark
- **Picker in a `<label>`:** a click on the name of a weekday, an empty space or a time wheel no longer closes the calendar
- **Label of a picker:** a second click on the label closes the calendar. It closed and opened again
- **Clear button:** it no longer covers the text. Text that is too long ends with `…`
- **Weeks:** an `initValue` of more than 7 days is not used and is reported by `onError`. Fewer than 7 days become the full week, so a part of a week that `minDate` or `maxDate` cuts off is reported too
- **Weeks with a time:** a week ends at 23:59, so its last day is included. It ended at 00:00
- **Ranges with a time:** an `initValue` that ends at an earlier time on the same day is not used and is reported by `onError`, like one that ends on an earlier day
- **Right-to-left ranges with a time:** the start time is on the right, so it is read first
- **Disabled weekend days:** with `showWeekend`, they have the color of other disabled days
- **Months:** the calendar no longer jumps to another month when your app changes the value in `onChange`, such as sorting the dates or rounding the minutes
- **Time of a picked day:** with `withTime`, a day starts at 00:00 and the end of a range is 23:59 until the user selects a time. Both got the current time. A time that is already selected is kept
- **Changing `withTime`:** the date that the user selected stays. It no longer changes back to `initValue`. A selected range or week without times ends at 23:59
- **`initValue` without a time:** with `withTime`, a `Day` without `hour` and `minute` shows 00:00 in the input too, like the calendar. The end of a range or week is 23:59, also for date strings such as `"2026-05-08"`, and `onChange` reports it once
- **Ranges picked backwards:** the selected start time stays at the start. It moved to the end
- **Font:** the days, the buttons and the input have the font of the calendar or your page, and not the font of the browser
- **Presets with a time:** a preset without its own times starts at 00:00 and ends at 23:59. "Last 7 days", "Last 30 days" and custom presets used the current time
- **Selected weekend days of another month:** with `showWeekend`, they are no longer white on light green
- **Closing the calendar in `onDateSelect`:** `onChange` runs too. The selected date was lost when your app removed the calendar in `onDateSelect`, such as to close its own popover
- **Very old dates in the Jalali calendar:** a JavaScript `Date` or timestamp before the first Jalali year, such as the empty date of .NET (`0001-01-01`), is ignored and reported by `onError`. It crashed the app
- **Picker in a scrolling panel:** the calendar closes when its input is scrolled out of the panel. It only closed when the input left the window
- **Persian numerals:** `parseDateString` and `parseAndValidateDate` read them in the Gregorian calendar too
- **Date functions:** `addDays`, `addMonths`, `addYears` and the `subtract` functions no longer add 00:00 to a day without a time. With `withTime`, a range or preset made with them ended at 00:00, without its last day
- **`getStartOfWeek` and `getEndOfWeek`:** they return 00:00 and 23:59, like `startOfMonth` and `endOfMonth`
- **Weeks without `withTime`:** the days in `onChange` have no `hour` and `minute`, like those of a range
- **Month names in a small calendar:** the number is above the name, so long names no longer overlap
- **`--calendar-month-view-font-size-selected`:** it works for months with a number too. The default is 14px, the size that these months already had
- **Days with only an `hour`:** `hour: 14` without a minute is 14:00. It became 00:00. An `hour` of `null` is a day without a time, and no longer crashes the picker
- **Multiple dates:** `withTime` has no effect with `type="multi"`. Some dates in the text had a time and others did not
- **The `Week` type:** `onChange` of `type="week"` gives a `Week`, so it can be used for the state. `Range` still works
- **Keyboard focus after a month change** (#59, thanks to @DBrotkatze):
  - `Ctrl` and an arrow key keep the focus on a day after picking a day of another month. The focus was lost
  - The calendar no longer takes the focus from another field after `Ctrl` and an arrow key
  - Picking a day of another month keeps the focus when your app renders very often
  - After clicking a day of another month, `Home`, `End`, `PageUp` and `PageDown` focus the day that Enter selects. Sometimes another day had the focus
  - When your app sets a date in another month, the keyboard starts on that date. It started on another day of that month
  - When your app moves the focus in `onMonthNavigate`, it stays there. The calendar took it back
  - With `ReactDOM.render` of React 18, the arrow keys and `T` go to the right day of another month

## 3.0.0-beta.1

Version 3 has a wheel time picker, your own languages, no dependencies and many bug fixes. Most apps only need the new version. The [Migration Guide](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/migration/) has all changes with examples.

```bash
npm install react-calendar-datetime-picker@beta
```

### Breaking changes

- **German, Spanish, French and Korean have their own import** (#54, #55). `locale="de"` shows English now.

  ```diff
  +import { de } from 'react-calendar-datetime-picker/locales'

  -<DtPicker locale="de" />
  +<DtPicker locale={de} />
  ```

- **Four duplicate functions are removed** (#53).

  | Removed                   | Use instead                           |
  | ------------------------- | ------------------------------------- |
  | `convertToJalali(day)`    | `gregorianToJalali(day)`              |
  | `convertToGregorian(day)` | `jalaliToGregorian(day)`              |
  | `convertToFa(day)`        | `dayToString(gregorianToJalali(day))` |
  | `convertToEn(day)`        | `dayToString(jalaliToGregorian(day))` |

- **JavaScript dates in `onChange` are in local time** (#40). Do not read them with `toISOString()` or `getUTCDate()`.
- **Date strings are read differently** (#40, #41). Strings without a time are local days, and strings in `initValue` follow `dateFormat`. Dates that do not exist or have no clear order are reported by `onError`.
- **`isRequired` works** (#41). A form with an empty required picker cannot be submitted.
- **`autoClose` is off by default with `withTime`** (#41).
- **A week with a disabled day cannot be selected** (#41).
- **A Jalali calendar follows `locale`** (#41). In German, for example, it no longer shows Persian text.
- **`onDateSelect` gives the clicked day with `type="week"`** (#58), not the first day of the week.
- **`getDifferenceInYears` counts only full years** (#58), also to an earlier date.
- **`Ctrl` + arrow keys follow the reading direction** in right-to-left calendars (#60).
- **The styles no longer change `box-sizing` for the whole page** (#41).

Smaller changes, such as translated placeholders, are in the Migration Guide.

### New

- `WheelTimePicker` from `react-calendar-datetime-picker/addons`: select the time with scrolling wheels. Pass it to the new `timePicker` prop (#50, #54)
- `showGregorianDays` shows the Gregorian days in the Jalali calendar (#52)
- `locale` accepts an object with the texts of your own language (#54, #55)
- Month numbers in the month list of the Jalali calendar (#52)
- No dependencies: `jalaali-js` is replaced by a small converter (#51)
- New functions: `isSameMonth`, `isSameYear`, `isLeapYear`, `getStartOfWeek`, `getEndOfWeek` and `getDaysInRange` (#44)
- More exported types, such as `CalendarUILocale`, `CalendarTranslations` and `RangeDate` (#44)
- The docs are in the package as Markdown, for AI coding tools: `dist/docs/llms.txt` (#45)

### Fixed

- **Selection:** picking another day keeps the selected time. Changing the end time of a range on one day no longer changes the start time (#40, #41)
- **`initValue`:** every date format works with every `type`, and so does a range without an end. `new Date()` no longer causes a render loop (#40, #41)
- **Months:** the calendar no longer jumps to another month when you pass the dates of `onChange` back (#60)
- **Next.js and Node:** the components work in Server Components, the ES module loads in Node, and prerendered pages show the correct day as today (#40, #41, #60)
- **Keyboard and screen readers:** the focus stays in the open picker, the arrow keys skip disabled days, and labels are in the language of the calendar (#40, #41, #58, #60)
- **Position:** the picker opens at its input inside elements with a CSS transform, and stays above it when the month gets longer. Several months stack on small screens (#43)
- **Dark theme:** `dark` also changes the input (#43)
- **`dateFormat`:** normal text in the format is kept (#41)
- **`DtPicker`:** closes when it is disabled while it is open (#41)
- **Weeks:** the word "Week" is in the language of the calendar (#57)
- **Timezones:** days that a timezone skipped can be reached and selected (#57)

### Docs

- [Version 2](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/v2/) and [version 1](https://mehdi-nasiri-jahroodi.github.io/react-calendar-datetime-picker/legacy/) stay online (#61)
