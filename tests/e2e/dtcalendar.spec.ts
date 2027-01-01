import { test, expect, type Page } from '@playwright/test'
import { cell, expectValue, grid, openApp } from './test-helpers'

const calendar = (page: Page) => page.getByTestId('dtcalendar-basic-container')

test.describe('DtCalendar', () => {
  test.beforeEach(({ page }) => openApp(page))

  test('should show the current month, with its weekdays', async ({ page }) => {
    await expect(grid(calendar(page), 'December 2026')).toBeVisible()
    await expect(calendar(page).getByRole('columnheader')).toHaveText([
      'Su',
      'Mo',
      'Tu',
      'We',
      'Th',
      'Fr',
      'Sa'
    ])

    // December 9 is a Wednesday, so it is below that name
    const wednesday = (await calendar(page)
      .getByRole('columnheader', { name: 'We' })
      .boundingBox())!
    const today = (await cell(
      calendar(page),
      '9 December 2026, Today'
    ).boundingBox())!
    expect(
      Math.abs(wednesday.x + wednesday.width / 2 - (today.x + today.width / 2))
    ).toBeLessThan(2)
  })

  test('should select a day', async ({ page }) => {
    await cell(calendar(page), '15 December 2026').click()
    await expect(calendar(page).locator('[aria-selected="true"]')).toHaveId(
      /^day-2026-12-15-/
    )
    await expectValue(page, 'dtcalendar-basic', {
      year: 2026,
      month: 12,
      day: 15
    })

    // Another day replaces it
    await cell(calendar(page), '16 December 2026').click()
    await expect(calendar(page).locator('[aria-selected="true"]')).toHaveId(
      /^day-2026-12-16-/
    )
  })

  test('should go to the months before and after', async ({ page }) => {
    for (const month of ['January 2027', 'February 2027', 'March 2027']) {
      await calendar(page).getByTitle('next').click()
      await expect(grid(calendar(page), month)).toBeVisible()
    }
    for (const month of [
      'February 2027',
      'January 2027',
      'December 2026',
      'November 2026'
    ]) {
      await calendar(page).getByTitle('previous').click()
      await expect(grid(calendar(page), month)).toBeVisible()
    }
  })

  test('should go to a picked year and month', async ({ page }) => {
    await calendar(page).getByRole('button', { name: 'December' }).click()
    await expect(cell(calendar(page), 'December')).toHaveAttribute(
      'aria-selected',
      'true'
    )
    await calendar(page).getByRole('button', { name: '2026' }).click()

    // The list is long, and it scrolls to the current year
    await expect(cell(calendar(page), '2026')).toBeInViewport()
    await expect(cell(calendar(page), '1900')).not.toBeInViewport()

    await cell(calendar(page), '2024').click()
    await expect(grid(calendar(page), 'Select month')).toBeVisible()
    await cell(calendar(page), 'February').click()
    await expect(grid(calendar(page), 'February 2024')).toBeVisible()
    await cell(calendar(page), '29 February 2024').click()
    await expectValue(page, 'dtcalendar-basic', {
      year: 2024,
      month: 2,
      day: 29
    })
  })

  test('should go to today with the today button', async ({ page }) => {
    await calendar(page).getByTitle('next').click()
    await expect(grid(calendar(page), 'January 2027')).toBeVisible()

    await calendar(page)
      .getByRole('button', { name: 'Today', exact: true })
      .click()
    const december = grid(calendar(page), 'December 2026')
    await expect(december.locator('[aria-current="date"]')).toHaveAttribute(
      'aria-label',
      '9 December 2026, Today'
    )

    // It only shows the month
    await expect(december.locator('[aria-selected="true"]')).toHaveCount(0)
    await expect(page.getByTestId('dtcalendar-basic-result')).toHaveCount(0)
  })

  test('should follow the keyboard', async ({ page }) => {
    await cell(calendar(page), '15 December 2026').click()
    // The keys of the Accessibility page of the docs
    for (const [key, day] of [
      ['ArrowRight', '16 December 2026'],
      ['ArrowDown', '23 December 2026'],
      ['ArrowLeft', '22 December 2026'],
      ['ArrowUp', '15 December 2026'],
      ['Home', '1 December 2026'],
      ['End', '31 December 2026'],
      ['PageDown', '31 January 2027'],
      ['ArrowRight', '1 February 2027'],
      ['PageUp', '1 January 2027'],
      ['t', '9 December 2026, Today']
    ]) {
      await page.keyboard.press(key)
      await expect(cell(calendar(page), day)).toBeFocused()
    }

    // Moving the focus doesn't select
    await expectValue(page, 'dtcalendar-basic', {
      year: 2026,
      month: 12,
      day: 15
    })
    await page.keyboard.press('Space')
    await expectValue(page, 'dtcalendar-basic', {
      year: 2026,
      month: 12,
      day: 9
    })
  })

  test('should focus the same day of the new month with Ctrl and an arrow key', async ({
    page
  }) => {
    await cell(calendar(page), '15 December 2026').click()
    await page.keyboard.press('End')
    await expect(cell(calendar(page), '31 December 2026')).toBeFocused()

    // January also shows 31 December
    await page.keyboard.press('Control+ArrowRight')
    await expect(cell(calendar(page), '31 January 2027')).toBeFocused()
    await page.keyboard.press('Enter')
    await expectValue(page, 'dtcalendar-basic', {
      year: 2027,
      month: 1,
      day: 31
    })
  })

  test('should focus the day that Enter selects after clicking a day of another month', async ({
    page
  }) => {
    // The first day of a range doesn't change the month
    const range = page.getByTestId('time-range-section')
    await cell(range, '2 January 2027').click()
    await expect(grid(range, 'December 2026')).toBeVisible()

    await page.keyboard.press('Home')
    await expect(cell(range, '1 December 2026')).toBeFocused()
  })
})
