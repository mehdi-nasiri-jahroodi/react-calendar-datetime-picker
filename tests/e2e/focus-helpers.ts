import { type Locator, type Page } from '@playwright/test'
import type { FocusOptions } from '../e2e-app/src/focus-test'

/** Open the page with one calendar on Wednesday, December 9, 2026 */
export async function openFocusApp(
  page: Page,
  options: FocusOptions,
  { strictMode = true, path = '/' } = {}
) {
  await page.clock.setFixedTime(new Date(2026, 11, 9, 12))
  const params = new URLSearchParams({ focus: JSON.stringify(options) })
  if (!strictMode) params.set('noStrictMode', '')
  const response = await page.goto(`${path}?${params}`)
  await page.waitForFunction(() => 'focusTest' in window)
  return response
}

/** "2026-12-9" as the value of a calendar */
export const toDay = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  return { year, month, day }
}

/** A day by its date, such as "2026-12-9" */
export const dayCell = (page: Page, date: string): Locator =>
  page.locator(`[id^="day-${date}-"]`)

/** Wait for the effects and timers of the last change */
export const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        setTimeout(() =>
          requestAnimationFrame(() => setTimeout(() => resolve(), 30))
        )
      })
  )

/**
 * Press a key and wait. Don't wait for the right day: the focus has to be there
 * before the next key, and a check that retries hides a focus that comes late.
 */
export async function press(page: Page, key: string) {
  await page.keyboard.press(key)
  await settle(page)
}

/** Click a day and wait */
export async function clickDay(page: Page, date: string) {
  await dayCell(page, date).click()
  await settle(page)
}

/** The date of the focused day, or the name of another focused element */
export const getFocus = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const active = document.activeElement ?? document.body
    return (
      active.id.match(/^day-(\d+-\d+-\d+)-/)?.[1] ??
      (active.id ||
        active.getAttribute('title') ||
        active.getAttribute('role') ||
        active.tagName.toLowerCase())
    )
  })

/** The day that the calendar marks as its current one, for Tab */
export const getTabStop = (page: Page): Promise<string | undefined> =>
  page.evaluate(() => {
    const days = document.querySelectorAll('[id^="day-"][tabindex="0"]')
    const dates = [...days].map(({ id }) => id.split('-').slice(1, 4).join('-'))
    return dates.join(' and ')
  })

/** Press Enter, and get the day that it selected */
export async function pressEnter(page: Page): Promise<string | null> {
  await page.evaluate(() => {
    window.focusTest.selected = null
  })
  await press(page, 'Enter')
  return page.evaluate(() => window.focusTest.selected)
}

/** The first displayed month, such as "2026-12" */
export const getMonth = (page: Page) =>
  page.locator('[data-month]').getAttribute('data-month')
