# Docs review 2: Is it simple and easy to understand?

Reviewed at `46e7de3` on 2026-12-27.

**Update 2026-12-28:** priorities 1 to 6 are done on the branch `docs/fix-accuracy`. Still open: 7 (merge the repeated content), 8 (split Examples into guides) and 9 (MDX). The text below describes the docs from before.

Wrong information is in [DOCS_ACCURACY_REVIEW.md](./DOCS_ACCURACY_REVIEW.md); this file is about clarity.

**Short answer: the content is there, but it is too long and hard to find.** The biggest improvement is to remove text, not to add more.

This is an expert reading, not a test with real users.

## What already works well

- Almost every feature has a live preview with its code.
- The warning about months (`Day` starts at 1, JavaScript `Date` at 0) is clear and in the right places.
- The `onChange` page shows real values, not only types.
- The descriptions of `autoClose`, `isRequired` and `dateFormat` in the API reference are short and exact. Use them as the model for the others.
- There is a search, a sidebar and a dark theme.

## Main problems

### 1. Pages are too long

Approximate words shown on each page:

| Page                      | Words |
| ------------------------- | ----- |
| Examples                  | 8,800 |
| Customization             | 3,000 |
| Types                     | 2,100 |
| Internationalization      | 2,000 |
| Utilities                 | 1,500 |
| Accessibility             | 1,250 |
| Understanding Date Values | 900   |
| API Reference             | 900   |
| Quick Start               | 400   |

The Examples page has about 60 examples on one page. Many differ by one prop: there are nine for the week settings alone.

**Improve:** give each topic its own page with two or three examples. For week start, one example with a selector for the day replaces most of the nine.

### 2. The same information is in many places

| Information                    | Repeated in                                                                  |
| ------------------------------ | ---------------------------------------------------------------------------- |
| Supported languages            | README, homepage, Internationalization (twice), Customization (twice), Types |
| Translation keys               | Internationalization (twice) and Customization                               |
| `Day`, `Range` and other types | Types, API Reference, Understanding Date Values                              |
| Utility functions              | Utilities (list and details) and API Reference                               |
| Feature list                   | README (three times) and homepage                                            |

This is also why the docs are partly wrong: one copy was updated and the others were not.

**Improve:** keep each fact in one place and link to it.

### 3. The first steps are not clear

- The "Next steps" send users in circles: Quick Start links to Installation, and Installation links back to Quick Start.
- Quick Start says it teaches "80% of the React Calendar concepts", then shows short pieces with undefined names such as `setDateRange`.
- It does not show the result of the code.
- Installation does not say that React 18 or newer is needed.

**Improve:** one page: install, copy one full example, see the result, then three links.

### 4. "Locale" has two meanings

| Used for                                                                     | Values                |
| ---------------------------------------------------------------------------- | --------------------- |
| Language: `locale` prop                                                      | `en`, `fa`, `de`...   |
| Calendar: `CalendarLocale` type, and the `locale` parameter of the utilities | `gregorian`, `jalali` |

Quick Start even has a section "Calendar Locales" that is about the calendar and not the language.

**Improve:** always write **language** for `locale` and **calendar** for `calendarSystem`, and add this once near the start:

> `calendarSystem` sets which calendar is used. `locale` sets the language. You can combine them freely.

In the utilities, show the parameter as `calendarSystem`. The code already uses that name in most of them.

### 5. Marketing words instead of facts

"Comprehensive", "enhanced", "robust", "seamless", "rich" and "maximum flexibility" appear often and do not help the reader. The homepage also has general text such as "Create user interfaces from components".

**Improve:** say what the feature does. If a sentence still makes sense without the adjective, remove it.

### 6. Internal details are shown to users

Words like "normalized", "normalization errors", "internal Day object" and "final calculated value" describe the code, not the use.

**Improve:** use **selected date**, **invalid value** and **`Day` object**.

### 7. Reference tables do not help enough

- Most utilities have an empty description.
- Many props only repeat their name: `todayBtn` is "Show today button", `constraints` is "Date constraints".
- More than 30 props are in one list without groups.

**Improve:** group the props (value, calendar, limits, display, input, events) and give each one a useful sentence.

### 8. Common questions have no answer

- Is it controlled? What happens when I change `initValue` later?
- How do I clear or reset the date from my code?
- How do I use it in a form or with validation?
- Does it work with Next.js, and do I need `'use client'`?
- How do I send the date to my API? (Answered, but inside a long "Important" box.)
- How do I convert a Jalali date to a Gregorian one?
- Why does my calendar have no styles? (The CSS import is missing.)

**Improve:** add a short "Common tasks" page. This is probably the most useful new page.

## Suggested structure

```text
Start
  Quick Start            install + first picker + result
  Dates and onChange     what you get, how to save it
Guides
  Selection types        single, range, multiple, week
  Date and time
  Limit dates
  Language and calendar  Jalali, languages, RTL, own texts
  Styling                dark, CSS variables, classes, icons
  Own button or input
  Common tasks           forms, Next.js, reset, API
Reference
  Props
  Types
  Utilities
  Keyboard and accessibility
Migrate from v1
```

What changes compared to now:

- **Installation** becomes part of Quick Start.
- **Examples** are moved into the guides.
- **Internationalization** and the language part of **Customization** become one page.
- **Types** are only on the Types page. Props link to them.

## Before and after

**Homepage**

> Before: The library for web and native user interfaces with comprehensive calendar support
>
> After: A date and time picker for React, with Gregorian and Jalali calendars.

**Quick Start**

> Before: Welcome to the React Calendar DateTime Picker documentation! This page will give you an introduction to 80% of the React Calendar concepts that you will use on a daily basis.
>
> After: Add a date picker to your React app in two steps.

**Dates and `onChange`**

> Before: The `onChange` callback now provides three parameters: (1) the internal `Day` object maintaining calendar system integrity, (2) a JavaScript `Date` object always in Gregorian calendar and in the user's local time, and (3) a pre-formatted string ready for display. This gives you maximum flexibility to choose which format to use based on your needs.
>
> After: `onChange` gives you the selected date in three forms:
>
> | Parameter | Example                             | Use it to                 |
> | --------- | ----------------------------------- | ------------------------- |
> | `value`   | `{ year: 2025, month: 12, day: 2 }` | Save it in state          |
> | `jsDate`  | JavaScript `Date`, always Gregorian | Work with other date code |
> | `text`    | `"2025/12/02"`                      | Show it to the user       |

**Range**

> Before: onChange fires ONCE after both dates are selected
>
> After: `onChange` runs after each click. After the first click, `to` is `null`. Wait until `to` has a value before you use the range.

**Props**

> Before: `todayBtn`: Show today button
>
> After: `todayBtn`: Shows a button that goes to the current month. It does not select today.

**README feature**

> Before: Comprehensive Error Handling - Robust error handling with onError callback for validation errors
>
> After: `onError` tells you when a date or limit is invalid.

## README

The README lists the features three times: "Features", "New Features in v2.x" and "Keywords". Keep only:

1. One sentence and the picture
2. Six to eight features
3. Install
4. One working example
5. Links to the website
6. Development and license

## Writing rules for the docs

- One idea per sentence, about 20 words at most.
- Start with what the user can do, then show the code, then the details.
- Every example must work when copied: with imports and state.
- Use the same word for the same thing everywhere.
- Use a warning box only when something can go wrong.

## Priorities

| Order | What                                                          | Effort | Benefit            |
| ----- | ------------------------------------------------------------- | ------ | ------------------ |
| 1     | Fix the errors in the accuracy review                         | Medium | Very high          |
| 2     | Rewrite Quick Start as one short page                         | Small  | High               |
| 3     | Shorten the README                                            | Small  | High               |
| 4     | Explain language and calendar, and use the words the same way | Small  | High               |
| 5     | Describe every prop and utility                               | Medium | High               |
| 6     | Add "Common tasks"                                            | Medium | High               |
| 7     | Merge the repeated content                                    | Medium | Medium             |
| 8     | Split Examples into guides                                    | Large  | High               |
| 9     | Move the text to MDX                                          | Large  | Easier to maintain |

**Before the release:** 1 to 4. The rest can follow later.

Number 9 is already proposed in [MDX_EVALUATION.md](./MDX_EVALUATION.md). Do it together with 7 and 8, so the text is not moved twice.
