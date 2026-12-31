import { test, expect } from '@playwright/test'
import { cell, expectValue, grid, openApp } from './test-helpers'

test.describe('Calendar Systems', () => {
  test.beforeEach(({ page }) => openApp(page))

  test('should show the Jalali calendar in Persian, from right to left', async ({
    page
  }) => {
    const calendar = page.getByTestId('dtcalendar-jalali-container')
    await expect(grid(calendar, 'آذر ۱۴۰۵')).toBeVisible()
    // The week starts on Saturday
    await expect(calendar.getByRole('columnheader')).toHaveText([
      'ش',
      'ی',
      'د',
      'س',
      'چ',
      'پ',
      'ج'
    ])

    const left = async (text: string) =>
      (await calendar.getByRole('columnheader', { name: text }).boundingBox())!
        .x
    expect(await left('ج')).toBeLessThan(await left('ش'))

    // The year is left of the month
    const month = await calendar
      .getByRole('button', { name: 'آذر' })
      .boundingBox()
    const year = await calendar
      .getByRole('button', { name: '۱۴۰۵' })
      .boundingBox()
    expect(year!.x).toBeLessThan(month!.x)
  })

  test('should show the Gregorian calendar from left to right', async ({
    page
  }) => {
    const calendar = page.getByTestId('dtcalendar-gregorian-container')
    await expect(grid(calendar, 'December 2026')).toBeVisible()
    const left = async (text: string) =>
      (await calendar.getByRole('columnheader', { name: text }).boundingBox())!
        .x
    expect(await left('Su')).toBeLessThan(await left('Sa'))
  })

  test('should mark the same day as today', async ({ page }) => {
    const today = (name: string) =>
      page
        .getByTestId(`dtcalendar-${name}-container`)
        .locator('[aria-current="date"]')
    await expect(today('gregorian')).toHaveId(/^day-2026-12-9-/)
    await expect(today('jalali')).toHaveId(/^day-1405-9-18-/)
  })

  test('should go to the next Jalali month and select a day', async ({
    page
  }) => {
    const input = page
      .getByTestId('dtpicker-jalali-container')
      .getByRole('textbox')
    await input.click()
    const dialog = page.getByRole('dialog', { name: 'انتخاب تاریخ' })
    await dialog.getByTitle('بعدی').click()
    await expect(grid(dialog, 'دی ۱۴۰۵')).toBeVisible()
    await cell(dialog, '۵ دی ۱۴۰۵').click()
    await expect(input).toHaveValue('۱۴۰۵/۱۰/۰۵')
    await expectValue(page, 'dtpicker-jalali', {
      year: 1405,
      month: 10,
      day: 5
    })
  })

  test('should reverse the left and right arrow keys in Persian', async ({
    page
  }) => {
    const calendar = page.getByTestId('dtcalendar-jalali-container')
    await cell(calendar, '۱۰ آذر ۱۴۰۵').click()
    await page.keyboard.press('ArrowLeft')
    await expect(cell(calendar, '۱۱ آذر ۱۴۰۵')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(cell(calendar, '۱۰ آذر ۱۴۰۵')).toBeFocused()
  })

  test('should keep the values of two calendars apart', async ({ page }) => {
    const gregorian = page.getByTestId('dtcalendar-gregorian-container')
    const jalali = page.getByTestId('dtcalendar-jalali-container')
    await cell(gregorian, '15 December 2026').click()
    await cell(jalali, '۱۰ آذر ۱۴۰۵').click()

    await expectValue(page, 'dtcalendar-gregorian', {
      year: 2026,
      month: 12,
      day: 15
    })
    await expectValue(page, 'dtcalendar-jalali', {
      year: 1405,
      month: 9,
      day: 10
    })
    await expect(page.getByTestId('dtcalendar-basic-result')).toHaveCount(0)
  })

  test('should not mirror a left-to-right calendar on a right-to-left page', async ({
    page
  }) => {
    await page.evaluate(() => (document.documentElement.dir = 'rtl'))

    const arrow = (testId: string) =>
      page.getByTestId(testId).locator('.calendar-nav-icon').first()
    await expect(arrow('dtcalendar-gregorian-container')).toHaveCSS(
      'transform',
      'none'
    )
    await expect(arrow('dtcalendar-jalali-container')).toHaveCSS(
      'transform',
      'matrix(-1, 0, 0, 1, 0, 0)'
    )

    // The button to open the picker stays on the right
    const picker = page.getByTestId('dtpicker-gregorian-container')
    const input = (await picker.locator('input').boundingBox())!
    const toggle = (await picker
      .locator('.calendar-picker-toggle')
      .boundingBox())!
    expect(toggle.x).toBeGreaterThan(input.x + input.width / 2)
  })

  test('should show the start time first from right to left', async ({
    page
  }) => {
    const times = page
      .getByTestId('time-range-rtl-section')
      .locator('.time-selector')
    const start = (await times.filter({ hasText: 'از' }).boundingBox())!
    const end = (await times.filter({ hasText: 'تا' }).boundingBox())!
    expect(start.y).toBe(end.y)
    expect(start.x).toBeGreaterThan(end.x)

    // Hours stay left of the minutes
    const hour = (await times
      .first()
      .locator('.time-selector-hour')
      .boundingBox())!
    const minute = (await times
      .first()
      .locator('.time-selector-minute')
      .boundingBox())!
    expect(hour.x).toBeLessThan(minute.x)
  })
})
