import { test, expect, type Locator, type Page } from '@playwright/test'
import { cell, expectValue, grid, openApp } from './test-helpers'

const input = (page: Page, name = 'gregorian') =>
  page.getByTestId(`dtpicker-${name}-container`).getByRole('textbox')
const dialog = (page: Page) => page.getByRole('dialog')
const december = (day: number) => ({ year: 2026, month: 12, day })

test.describe('DtPicker', () => {
  test.beforeEach(({ page }) => openApp(page))

  test('should show the placeholder until a date is selected', async ({
    page
  }) => {
    await expect(input(page)).toHaveAttribute('placeholder', 'Select a date')
    await expect(input(page)).toHaveValue('')
  })

  test('should select a day, show it and close', async ({ page }) => {
    await input(page).click()
    await cell(dialog(page), '15 December 2026').click()

    await expect(dialog(page)).toHaveCount(0)
    await expect(input(page)).toHaveValue('2026/12/15')
    await expectValue(page, 'dtpicker-gregorian', december(15))

    // The selected day is marked the next time
    await input(page).click()
    await expect(dialog(page).locator('[aria-selected="true"]')).toHaveId(
      /^day-2026-12-15-/
    )
  })

  test('should select a day in another month', async ({ page }) => {
    await input(page).click()
    await dialog(page).getByTitle('next').click()
    await expect(grid(dialog(page), 'January 2027')).toBeVisible()
    await cell(dialog(page), '20 January 2027').click()
    await expect(input(page)).toHaveValue('2027/01/20')
  })

  test('should select a range and close after the second day', async ({
    page
  }) => {
    await input(page, 'range').click()
    await cell(dialog(page), '10 December 2026').click()
    await expect(dialog(page)).toBeVisible()
    await expectValue(page, 'dtpicker-range', {
      from: december(10),
      to: null
    })

    await cell(dialog(page), '12 December 2026').click()
    await expect(dialog(page)).toHaveCount(0)
    await expect(input(page, 'range')).toHaveValue(
      'From 2026/12/10 To 2026/12/12'
    )
    await expectValue(page, 'dtpicker-range', {
      from: december(10),
      to: december(12)
    })
  })

  test('should clear the date with the clear button', async ({ page }) => {
    const container = page.getByTestId('dtpicker-gregorian-container')
    const clear = container.getByRole('button', { name: 'Clear' })
    await expect(clear).toHaveCount(0)

    await input(page).click()
    await cell(dialog(page), '15 December 2026').click()
    await clear.click()
    await expect(input(page)).toHaveValue('')
    await expect(page.getByTestId('dtpicker-gregorian-result')).toHaveCount(0)
    await expect(clear).toHaveCount(0)
  })

  test.describe('Closing', () => {
    test('should close with Escape and give the focus back', async ({
      page
    }) => {
      await input(page).click()
      await expect(cell(dialog(page), '9 December 2026, Today')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(dialog(page)).toHaveCount(0)
      await expect(input(page)).toBeFocused()
    })

    test('should close with a click outside', async ({ page }) => {
      await input(page).click()
      await expect(dialog(page)).toBeVisible()
      // The picker ignores the first 150ms, so a click can come too early
      await expect(async () => {
        await page.getByRole('heading', { name: 'E2E Test App' }).click()
        await expect(dialog(page)).toHaveCount(0, { timeout: 200 })
      }).toPass()
      await expect(input(page)).toHaveValue('')
    })

    test('should open again after closing several times', async ({ page }) => {
      for (let i = 0; i < 3; i++) {
        await input(page).click()
        await expect(dialog(page)).toHaveCount(1)
        await page.keyboard.press('Escape')
        await expect(dialog(page)).toHaveCount(0)
      }
      await input(page).click()
      await expect(grid(dialog(page), 'December 2026')).toBeVisible()
    })
  })

  test.describe('Accessibility', () => {
    test('should describe the input and the dialog', async ({ page }) => {
      await expect(input(page)).toHaveAttribute('aria-haspopup', 'dialog')
      await expect(input(page)).toHaveAttribute('aria-expanded', 'false')
      await input(page).click()
      await expect(input(page)).toHaveAttribute('aria-expanded', 'true')
      await expect(dialog(page)).toHaveAttribute('aria-modal', 'true')
      await expect(dialog(page)).toHaveAccessibleName('Select date')
    })

    test('should select a day with only the keyboard', async ({ page }) => {
      await input(page).focus()
      await page.keyboard.press('Enter')
      await expect(cell(dialog(page), '9 December 2026, Today')).toBeFocused()
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowDown')
      await expect(cell(dialog(page), '17 December 2026')).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(input(page)).toHaveValue('2026/12/17')
      await expect(dialog(page)).toHaveCount(0)
    })

    test('should keep the focus inside with Tab', async ({ page }) => {
      await input(page).click()
      await expect(cell(dialog(page), '9 December 2026, Today')).toBeFocused()
      const isInside = () =>
        dialog(page).evaluate((element) =>
          element.contains(document.activeElement)
        )
      const reached = new Set<string>()
      for (let i = 0; i < 8; i++) {
        await page.keyboard.press('Tab')
        expect(await isInside()).toBe(true)
        reached.add(
          await page.evaluate(
            () =>
              document.activeElement!.getAttribute('title') ||
              document.activeElement!.textContent!.trim()
          )
        )
      }
      for (const name of ['previous', 'December', '2026', 'next']) {
        expect(reached).toContain(name)
      }
    })
  })

  test('should scroll to the footer on a short screen', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await page.getByTestId('wheel-picker').getByRole('textbox').click()
    const calendar = dialog(page).locator('.calendar-core')
    await expect(calendar).toBeInViewport({ ratio: 1 })

    await calendar.evaluate((element) => element.scrollTo(0, 1000))
    await expect(calendar.getByLabel('Minute')).toBeInViewport({ ratio: 1 })
    // The month can still be changed
    await expect(calendar.getByTitle('next')).toBeInViewport({ ratio: 1 })
  })

  for (const selector of [
    '.calendar-picker-modal',
    '.calendar-picker-modal .calendar-core'
  ]) {
    test(`should fill a custom width of ${selector}`, async ({ page }) => {
      await page.addStyleTag({ content: `${selector} { width: 420px }` })
      await page.getByTestId('wheel-picker').getByRole('textbox').click()
      const widthOf = (locator: Locator) =>
        locator.evaluate((element: HTMLElement) => element.offsetWidth)
      const calendar = dialog(page).locator('.calendar-core')
      expect(await widthOf(calendar)).toBe(420)
      expect(await widthOf(calendar.locator('.calendar-header'))).toBe(420)
      // The days share the width
      const day = calendar.locator('.calendar-day').first()
      expect(await widthOf(day)).toBeGreaterThan(50)
    })
  }

  test('should work in shadow DOM', async ({ page }) => {
    const section = page.getByTestId('shadow-section')
    await section.getByRole('textbox').click()
    await expect(cell(dialog(page), '9 December 2026, Today')).toBeFocused()
    // Clicks are watched a moment after opening
    await page.waitForTimeout(200)

    // The focus stays in the calendar
    await page.keyboard.press('Tab')
    await expect(
      dialog(page).getByRole('button', { name: 'Today' })
    ).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(dialog(page).getByTitle('previous')).toBeFocused()

    await cell(dialog(page), '15 December 2026').click()
    await expect(section.getByRole('textbox')).toHaveValue('2026/12/15')

    await section.getByRole('textbox').click()
    await page.waitForTimeout(200)
    await section.getByRole('heading').click()
    await expect(dialog(page)).toHaveCount(0)
  })

  for (const [name, edge] of [
    ['gregorian', 'right'],
    ['jalali', 'left']
  ] as const) {
    test(`should keep large days on the screen at the ${edge} edge`, async ({
      page
    }) => {
      await page
        .getByTestId(`dtpicker-${name}-container`)
        .evaluate((element, side) => {
          element.style.cssText = `position: fixed; top: 0; ${side}: 0; width: 250px; padding: 0`
          element.style.setProperty('--calendar-cell-size', '60px')
        }, edge)
      await input(page, name).click()
      const calendar = dialog(page).locator('.calendar-core')
      await expect(calendar).toBeInViewport({ ratio: 1 })
      expect((await calendar.boundingBox())!.width).toBe(420)
    })
  }

  for (const [name, width, height] of [
    ['mobile', 375, 667],
    ['tablet', 768, 1024]
  ] as const) {
    test(`should fit on a ${name} screen`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await input(page).click()
      await expect(grid(dialog(page), 'December 2026')).toBeVisible()
      const box = (await dialog(page).boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)

      await cell(dialog(page), '15 December 2026').click()
      await expect(input(page)).toHaveValue('2026/12/15')
    })
  }
})
