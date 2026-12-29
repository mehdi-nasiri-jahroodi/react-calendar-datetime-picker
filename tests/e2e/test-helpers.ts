import { expect, type Locator, type Page } from '@playwright/test'

/**
 * Open the test app on Wednesday, December 9, 2026. In the Jalali calendar that
 * is 18 Azar 1405.
 */
export async function openApp(page: Page): Promise<void> {
  await page.clock.setFixedTime(new Date(2026, 11, 9, 12))
  await page.goto('/')
  await page.waitForLoadState('networkidle')
}

/** The grid of a month, or of the month or year view */
export const grid = (container: Page | Locator, name: string): Locator =>
  container.getByRole('grid', { name, exact: true })

/** A day, month or year by its full name, such as "9 December 2026" */
export const cell = (container: Page | Locator, name: string): Locator =>
  container.getByRole('gridcell', { name, exact: true })

/** Check the value that a section of the test app got from onChange */
export async function expectValue(
  page: Page,
  testId: string,
  value: unknown
): Promise<void> {
  await expect
    .poll(async () =>
      JSON.parse(
        (await page.getByTestId(`${testId}-result-value`).textContent()) ?? ''
      )
    )
    .toEqual(value)
}
