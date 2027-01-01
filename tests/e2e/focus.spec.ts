/**
 * The focus after keys, clicks and changes of the app.
 *
 * These tests run in every browser, and with React 19 and both roots of React
 * 18, because the focus depends on when they run effects and timers. See
 * https://github.com/mehdi-nasiri-jahroodi/react-calendar-datetime-picker/issues/59
 */
import { test, expect, type Page } from '@playwright/test'
import {
  clickDay,
  dayCell,
  getFocus,
  getMonth,
  getTabStop,
  openFocusApp,
  press,
  pressEnter,
  settle,
  toDay
} from './focus-helpers'
import type { FocusOptions } from '../e2e-app/src/focus-test'

// A retry would hide a bug that only happens sometimes
test.describe.configure({ retries: 0 })

const single = (date: string, props = {}): FocusOptions => ({
  props: { initValue: toDay(date), ...props }
})

const december = {
  range: { from: toDay('2026-12-9'), to: null },
  week: { from: toDay('2026-12-6'), to: toDay('2026-12-12') },
  multi: [toDay('2026-12-9')]
}

test.describe('issue 59', () => {
  // Based on the unit test of @DBrotkatze in #62
  test('1. picking a day of another month right after the app rendered keeps the focus', async ({
    page
  }) => {
    await openFocusApp(page, single('2026-12-9'))
    await page.evaluate(() => window.focusTest.clickAfterRender('2027-1-1'))
    await settle(page)
    expect(await getMonth(page)).toBe('2027-1')
    expect(await getFocus(page)).toBe('2027-1-1')
  })

  for (const type of ['range', 'week', 'multi'] as const) {
    test(`2. ${type}: Ctrl and an arrow key keep the focus after picking a day of another month`, async ({
      page
    }) => {
      const options = { props: { type, initValue: december[type] } }
      for (const [date, key, month, nextKey, nextDate] of [
        ['2027-1-1', 'Control+ArrowRight', '2027-1', 'ArrowRight', '2027-1-2'],
        [
          '2026-11-30',
          'Control+ArrowLeft',
          '2026-11',
          'ArrowLeft',
          '2026-11-29'
        ]
      ]) {
        await openFocusApp(page, options)
        await clickDay(page, date)
        expect(await getMonth(page)).toBe('2026-12')
        await press(page, key)
        expect.soft(await getMonth(page)).toBe(month)
        expect.soft(await getFocus(page), key).toBe(date)
        await press(page, nextKey)
        expect.soft(await getFocus(page), nextKey).toBe(nextDate)
      }
    })
  }

  test('3. a change of the app takes no focus after Ctrl and an arrow key', async ({
    page
  }) => {
    await openFocusApp(page, single('2026-2-9', { numberOfMonths: 2 }))
    await clickDay(page, '2026-3-2')
    await press(page, 'Control+ArrowRight')
    expect(await getMonth(page)).toBe('2026-3')
    await page.locator('#other').click()
    await page.evaluate(() =>
      window.focusTest.setValue({ year: 2026, month: 3, day: 20 })
    )
    await settle(page)
    expect(await getFocus(page)).toBe('other')
  })

  test('4. Home, End, PageUp and PageDown focus the day that Enter selects', async ({
    page
  }) => {
    // The first day of a range doesn't change the month
    for (const [clicked, key, expected] of [
      ['2027-1-2', 'Home', '2026-12-1'],
      ['2027-1-2', 'End', '2026-12-31'],
      ['2027-1-2', 'PageUp', '2026-11-2'],
      ['2027-1-2', 'PageDown', '2027-1-2'],
      ['2026-11-30', 'Home', '2026-12-1'],
      ['2026-11-30', 'PageUp', '2026-11-30'],
      ['2026-11-30', 'PageDown', '2027-1-30']
    ]) {
      const name = `${key} on ${clicked}`
      await openFocusApp(page, { props: { type: 'range' } })
      await clickDay(page, clicked)
      expect(await getMonth(page)).toBe('2026-12')
      await press(page, key)
      expect.soft(await getFocus(page), name).toBe(expected)
      expect.soft(await pressEnter(page), `${name}, Enter`).toBe(expected)
    }
  })
})

// December 2026 also shows 29 and 30 November, and 1 and 2 January. January
// also shows 27 to 31 December, and November 1 to 5 December.
const keys: Record<string, [from: string, key: string, to: string][]> = {
  'the arrow keys': [
    ['2026-12-15', 'ArrowRight', '2026-12-16'],
    ['2026-12-15', 'ArrowLeft', '2026-12-14'],
    ['2026-12-15', 'ArrowDown', '2026-12-22'],
    ['2026-12-15', 'ArrowUp', '2026-12-8'],
    ['2026-12-31', 'ArrowRight', '2027-1-1'],
    ['2026-12-31', 'ArrowDown', '2027-1-7'],
    ['2026-12-1', 'ArrowLeft', '2026-11-30'],
    ['2026-12-1', 'ArrowUp', '2026-11-24']
  ],
  'Ctrl and an arrow key': [
    ['2026-12-15', 'Control+ArrowRight', '2027-1-15'],
    ['2026-12-15', 'Control+ArrowLeft', '2026-11-15'],
    ['2026-12-30', 'Control+ArrowRight', '2027-1-30'],
    ['2026-12-31', 'Control+ArrowRight', '2027-1-31'],
    ['2026-12-31', 'Control+ArrowLeft', '2026-11-30'],
    ['2026-12-1', 'Control+ArrowLeft', '2026-11-1'],
    ['2026-12-1', 'Control+ArrowRight', '2027-1-1']
  ],
  'Home and End': [
    ['2026-12-15', 'Home', '2026-12-1'],
    ['2026-12-15', 'End', '2026-12-31'],
    ['2026-12-31', 'Home', '2026-12-1'],
    ['2026-12-1', 'End', '2026-12-31']
  ],
  'PageUp and PageDown': [
    ['2026-12-15', 'PageDown', '2027-1-15'],
    ['2026-12-15', 'PageUp', '2026-11-15'],
    ['2026-12-31', 'PageDown', '2027-1-31'],
    ['2026-12-31', 'PageUp', '2026-11-30'],
    ['2026-12-1', 'PageUp', '2026-11-1'],
    ['2026-12-1', 'PageDown', '2027-1-1']
  ],
  'the T key': [
    ['2026-12-15', 't', '2026-12-9'],
    ['2026-11-15', 't', '2026-12-9'],
    ['2027-1-31', 't', '2026-12-9']
  ]
}

// Azar 1405 has 30 days, Shahrivar 31 and Esfand 29. Persian is read from
// right to left, so the left arrow goes to the next day.
const jalaliKeys: [from: string, key: string, to: string][] = [
  ['1405-9-15', 'ArrowLeft', '1405-9-16'],
  ['1405-9-30', 'ArrowLeft', '1405-10-1'],
  ['1405-9-1', 'ArrowRight', '1405-8-30'],
  ['1405-9-30', 'Control+ArrowLeft', '1405-10-30'],
  ['1405-9-1', 'Control+ArrowRight', '1405-8-1'],
  ['1405-6-31', 'Control+ArrowLeft', '1405-7-30'],
  ['1405-11-30', 'PageDown', '1405-12-29'],
  ['1405-9-30', 'PageDown', '1405-10-30'],
  ['1405-9-1', 'PageUp', '1405-8-1'],
  ['1405-9-15', 'End', '1405-9-30'],
  ['1405-9-15', 'Home', '1405-9-1'],
  ['1405-10-1', 't', '1405-9-18']
]

async function checkKeys(
  page: Page,
  rows: [from: string, key: string, to: string][],
  props = {},
  strictMode = true
) {
  for (const [from, key, to] of rows) {
    const name = `${key} on ${from}`
    await openFocusApp(page, single(from, props), { strictMode })
    await clickDay(page, from)
    await page.evaluate(() => {
      window.focusTest.visited = []
    })
    await press(page, key)
    expect.soft(await getFocus(page), name).toBe(to)
    // A screen reader reads every element that gets the focus
    const visited = await page.evaluate(() => window.focusTest.visited)
    expect
      .soft(
        visited.map((id) => id.split('-').slice(1, 4).join('-')),
        `${name}, all focused elements`
      )
      .toEqual([to])
    expect.soft(await pressEnter(page), `${name}, Enter`).toBe(to)
  }
}

for (const strictMode of [true, false]) {
  test.describe(strictMode ? 'in StrictMode' : 'without StrictMode', () => {
    for (const [name, rows] of Object.entries(keys)) {
      test(`${name}: the focus is on the day that Enter selects`, ({ page }) =>
        checkKeys(page, rows, {}, strictMode))
    }

    test('Jalali calendar: the focus is on the day that Enter selects', ({
      page
    }) => checkKeys(page, jalaliKeys, { calendarSystem: 'jalali' }, strictMode))
  })
}

test('keys go the other way in a Gregorian calendar from right to left', ({
  page
}) =>
  checkKeys(
    page,
    [
      ['2026-12-31', 'ArrowLeft', '2027-1-1'],
      ['2026-12-1', 'ArrowRight', '2026-11-30'],
      ['2026-12-31', 'Control+ArrowLeft', '2027-1-31'],
      ['2026-12-1', 'Control+ArrowRight', '2026-11-1']
    ],
    { locale: 'fa' }
  ))

for (const type of ['single', 'range', 'week', 'multi'] as const) {
  test(`${type}: the focus is always on the day that Enter selects`, async ({
    page
  }) => {
    for (const numberOfMonths of [1, 2, 3]) {
      const initValue = type === 'single' ? toDay('2026-12-9') : december[type]
      await openFocusApp(page, { props: { type, numberOfMonths, initValue } })
      await clickDay(page, '2026-12-30')

      const pressed: string[] = []
      for (const key of [
        ...['ArrowRight', 'ArrowRight', 'ArrowRight', 'Control+ArrowRight'],
        ...['End', 'Control+ArrowRight', 'PageUp', 'Home', 'ArrowLeft'],
        ...['Control+ArrowLeft', 'End', 'PageDown', 't', 'End'],
        ...['Control+ArrowLeft', 'ArrowDown', 'Control+ArrowRight']
      ]) {
        await press(page, key)
        pressed.push(key)
        const name = `${numberOfMonths} months, ${pressed.join(', ')}`
        expect(await getFocus(page), name).toBe(await getTabStop(page))
      }
      const focused = await getFocus(page)
      expect(await pressEnter(page)).toBe(focused)
    }
  })
}

test('keys skip disabled days', async ({ page }) => {
  const constraints = {
    minDate: toDay('2026-12-10'),
    maxDate: toDay('2027-1-20'),
    disabledDates: [toDay('2026-12-16')]
  }
  await openFocusApp(page, single('2026-12-15', { constraints }))
  await clickDay(page, '2026-12-15')
  for (const [key, expected] of [
    ['ArrowRight', '2026-12-17'],
    ['ArrowLeft', '2026-12-15'],
    ['Home', '2026-12-10'],
    ['End', '2026-12-31'],
    ['Control+ArrowRight', '2027-1-20'],
    ['PageUp', '2026-12-20'],
    ['PageDown', '2027-1-20'],
    // November has no day to select, so the grid gets the focus
    ['PageUp', '2026-12-20'],
    ['Control+ArrowLeft', 'grid'],
    ['ArrowDown', '2026-12-11']
  ]) {
    await press(page, key)
    expect(await getFocus(page), key).toBe(expected)
  }
  expect(await pressEnter(page)).toBe('2026-12-11')
})

test.describe('the calendar takes no focus', () => {
  const setValue = async (page: Page, date: string) => {
    await page.evaluate(
      (value) => window.focusTest.setValue(value),
      toDay(date)
    )
    await settle(page)
  }

  test('when it appears', async ({ page }) => {
    await openFocusApp(page, single('2026-12-9'))
    await settle(page)
    expect(await getFocus(page)).toBe('body')
  })

  test('when the app changes the date later', async ({ page }) => {
    for (const numberOfMonths of [1, 2]) {
      for (const key of ['ArrowRight', 'Control+ArrowRight', 'PageDown', 't']) {
        await openFocusApp(page, single('2026-12-9', { numberOfMonths }))
        await clickDay(page, '2026-12-15')
        await press(page, key)
        await page.locator('#other').click()
        for (const date of ['2026-12-20', '2027-1-31', '2026-11-30']) {
          await setValue(page, date)
          const name = `${numberOfMonths} months, ${key}, ${date}`
          expect.soft(await getFocus(page), name).toBe('other')
        }
      }
    }
  })

  test('when onChange moved it', async ({ page }) => {
    for (const date of ['2026-12-15', '2027-1-1']) {
      const options = { ...single('2026-12-9'), onChangeFocusesInput: true }
      await openFocusApp(page, options)
      await clickDay(page, date)
      expect.soft(await getFocus(page), `click on ${date}`).toBe('other')
    }
    // Enter right after a key that moves the focus
    await openFocusApp(page, {
      props: { type: 'range' },
      onChangeFocusesInput: true
    })
    await dayCell(page, '2026-12-31').focus()
    await press(page, 'ArrowRight')
    await press(page, 'Enter')
    expect.soft(await getFocus(page), 'Enter').toBe('other')
  })

  test('when onMonthNavigate moved it', async ({ page }) => {
    for (const [numberOfMonths, from, key] of [
      [1, '2026-12-15', 'Control+ArrowRight'],
      [1, '2026-12-15', 'PageDown'],
      [1, '2026-12-31', 'ArrowRight'],
      // 2 January stays visible
      [2, '2027-1-2', 'Control+ArrowRight'],
      [2, '2026-12-15', 'Control+ArrowRight']
    ] as const) {
      await openFocusApp(page, {
        ...single('2026-12-9', { numberOfMonths }),
        onMonthNavigateFocusesInput: true
      })
      await clickDay(page, from)
      await press(page, key)
      const name = `${numberOfMonths} months, ${key} on ${from}`
      expect.soft(await getMonth(page), name).toBe('2027-1')
      expect.soft(await getFocus(page), name).toBe('other')
    }
  })

  test('from a header button that is clicked right after a key', async ({
    page
  }) => {
    for (const numberOfMonths of [1, 2]) {
      // In the same task, and after the calendar rendered
      for (const delay of ['none', 'microtask', 'frame']) {
        await openFocusApp(page, single('2026-12-9', { numberOfMonths }))
        await dayCell(page, '2026-12-9').click()
        await settle(page)
        await page.evaluate(async (delay) => {
          const button =
            document.querySelector<HTMLElement>('.calendar-nav-prev')!
          document.activeElement!.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'ArrowRight',
              ctrlKey: true,
              bubbles: true
            })
          )
          if (delay === 'microtask') await Promise.resolve()
          if (delay === 'frame') {
            await new Promise((resolve) => requestAnimationFrame(resolve))
          }
          button.focus()
          button.click()
        }, delay)
        await settle(page)
        const name = `${numberOfMonths} months, ${delay}`
        expect.soft(await getMonth(page), name).toBe('2026-12')
        expect.soft(await getFocus(page), name).toBe('previous')
      }
    }
  })
})

test('the keyboard starts on a date that the app sets', async ({ page }) => {
  for (const [date, nextDate] of [
    ['2026-12-20', '2026-12-21'],
    ['2027-3-20', '2027-3-21']
  ]) {
    await openFocusApp(page, single('2026-12-9'))
    await page.evaluate(
      (value) => window.focusTest.setValue(value),
      toDay(date)
    )
    await settle(page)
    expect.soft(await getTabStop(page)).toBe(date)
    await dayCell(page, date).focus()
    await press(page, 'ArrowRight')
    expect.soft(await getFocus(page)).toBe(nextDate)
  }
})

test.describe('DtPicker', () => {
  for (const picker of ['input', 'trigger'] as const) {
    test(`gives the focus back to its ${picker}`, async ({ page }) => {
      await openFocusApp(page, { ...single('2026-12-9'), picker })
      const opener = page.locator('[aria-haspopup="dialog"]')
      const dialog = page.getByRole('dialog')

      // These bugs depend on timing, so open it a few times
      for (let i = 0; i < 3; i++) {
        for (const close of [
          () => press(page, 'Escape'),
          () => clickDay(page, '2026-12-15'),
          async () => {
            await press(page, 'ArrowRight')
            await press(page, 'Enter')
          },
          async () => {
            await press(page, 'Control+ArrowRight')
            await press(page, 'Escape')
          },
          // For the next round
          () => clickDay(page, '2026-12-9')
        ]) {
          const name = `round ${i + 1}, ${close}`
          await opener.click()
          await expect(dialog).toBeVisible()
          await settle(page)
          expect.soft(await getFocus(page), name).toBe(await getTabStop(page))
          await close()
          await expect(dialog).toBeHidden()
          await expect.soft(opener, name).toBeFocused()
        }
      }
    })
  }

  test('keeps the focus after picking a day of another month', async ({
    page
  }) => {
    const options = single('2026-12-9', { withTime: true })
    await openFocusApp(page, { ...options, picker: 'input' })
    const input = page.locator('.calendar-picker-input')
    await input.click()
    await settle(page)
    await clickDay(page, '2027-1-1')
    expect(await getFocus(page)).toBe('2027-1-1')
    await press(page, 'Escape')
    await expect(input).toBeFocused()
  })
})

test('works after server rendering, without warnings', async ({ page }) => {
  const response = await openFocusApp(page, single('2026-12-31'), {
    path: '/ssr'
  })
  // React 18 warns about layout effects on the server
  expect(response!.headers()['x-react-warnings']).toBe('[]')
  await settle(page)
  expect(await getFocus(page)).toBe('body')

  await clickDay(page, '2026-12-31')
  await press(page, 'Control+ArrowRight')
  expect(await getFocus(page)).toBe('2027-1-31')
  expect(await pressEnter(page)).toBe('2027-1-31')
})
