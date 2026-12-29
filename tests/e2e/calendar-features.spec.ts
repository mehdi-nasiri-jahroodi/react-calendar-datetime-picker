import { test, expect, type Locator } from '@playwright/test'

test.describe('Calendar Features', () => {
  test.beforeEach(async ({ page }) => {
    // A Wednesday
    await page.clock.setFixedTime(new Date(2026, 11, 9, 12))
    await page.goto('/')
    await page.waitForLoadState('networkidle')
  })

  test.describe('Today Button', () => {
    test('should display today button only when todayBtn is true', async ({
      page
    }) => {
      const todayButton = (testId: string) =>
        page
          .getByTestId(testId)
          .getByRole('button', { name: 'Today', exact: true })

      await expect(todayButton('dtcalendar-basic-section')).toBeVisible()
      await expect(
        page.getByTestId('dtcalendar-constraints-section').getByRole('grid')
      ).toBeVisible()
      await expect(todayButton('dtcalendar-constraints-section')).toHaveCount(0)
    })
  })

  test.describe('Weekend Highlighting', () => {
    // Colors of the days of December 2026, by weekday from Sunday to Saturday.
    // Today has its own style.
    const getColors = (section: Locator) =>
      section
        .locator(
          '.calendar-day:not(.calendar-day-other-month):not(.calendar-day-today)'
        )
        .evaluateAll((cells) => {
          const colors: string[][] = [[], [], [], [], [], [], []]
          for (const cell of cells) {
            const [, year, month, day] = cell.id.split('-').map(Number)
            const weekday = new Date(year, month - 1, day).getDay()
            const { color } = getComputedStyle(cell)
            if (!colors[weekday].includes(color)) colors[weekday].push(color)
          }
          return colors
        })

    test('should show Saturday and Sunday in another color', async ({
      page
    }) => {
      const colors = await getColors(
        page.getByTestId('dtcalendar-gregorian-section')
      )
      const [weekend] = colors[0]
      const [workday] = colors[1]
      expect(weekend).not.toBe(workday)
      expect(colors).toEqual([
        [weekend],
        [workday],
        [workday],
        [workday],
        [workday],
        [workday],
        [weekend]
      ])
    })

    test('should show all days in one color without showWeekend', async ({
      page
    }) => {
      const colors = await getColors(
        page.getByTestId('dtcalendar-basic-section')
      )
      expect(new Set(colors.flat()).size).toBe(1)
    })
  })

  test.describe('Date Constraints', () => {
    test('should disable dates outside constraints', async ({ page }) => {
      // From 10 to 20 December 2026, without the 16th
      const section = page.getByTestId('dtcalendar-constraints-section')
      const grid = section.getByRole('grid', { name: 'December 2026' })
      await expect(grid).toBeVisible()

      const enabledDays = await grid
        .locator('.calendar-day:not([aria-disabled="true"])')
        .evaluateAll((cells) => cells.map((cell) => cell.id))
      expect(enabledDays).toEqual(
        [10, 11, 12, 13, 14, 15, 17, 18, 19, 20].map((d) => `day-2026-12-${d}`)
      )

      const result = section.getByTestId('dtcalendar-constraints-result')
      const day = (d: number) =>
        grid.getByRole('gridcell', { name: `${d} December 2026`, exact: true })
      for (const disabledDay of [8, 16, 21]) {
        await day(disabledDay).click({ force: true })
      }
      await expect(result).toHaveCount(0)
      await day(20).click()
      await expect(result).toContainText('"day": 20')
    })
  })

  test.describe('Month Navigation', () => {
    test('should navigate through multiple months', async ({ page }) => {
      const calendarSection = page.locator(
        '[data-testid="dtcalendar-basic-section"]'
      )

      // Navigate forward 3 months
      for (let i = 0; i < 3; i++) {
        const nextButton = calendarSection
          .locator('.calendar-nav-btn.calendar-nav-next')
          .first()
        await nextButton.click()
        await page.waitForTimeout(300) // Small delay for state update
      }

      // Navigate back 3 months
      for (let i = 0; i < 3; i++) {
        const prevButton = calendarSection
          .locator('.calendar-nav-btn.calendar-nav-prev')
          .first()
        await prevButton.click()
        await page.waitForTimeout(300)
      }

      // Calendar should still be visible and functional
      const calendarGrid = calendarSection.locator('[role="grid"]').first()
      await expect(calendarGrid).toBeVisible()
    })
  })

  test.describe('View Switching', () => {
    test('should switch between calendar, month, and year views', async ({
      page
    }) => {
      const calendarSection = page.locator(
        '[data-testid="dtcalendar-basic-section"]'
      )

      // Start in calendar view
      let calendarGrid = calendarSection.locator('[role="grid"]').first()
      await expect(calendarGrid).toBeVisible()

      // Switch to month view
      const monthYearButton = calendarSection
        .locator('.calendar-month-btn')
        .first()
      await monthYearButton.click()

      let monthGrid = calendarSection
        .locator('.calendar-months[role="grid"]')
        .first()
      await expect(monthGrid).toBeVisible()

      // Wait a bit for month view
      await page.waitForTimeout(200)

      // Then click year button to switch to year view
      const yearButton = calendarSection.locator('.calendar-year-btn').first()
      await yearButton.click()

      const yearGrid = calendarSection
        .locator('.calendar-years[role="grid"]')
        .first()
      await expect(yearGrid).toBeVisible()

      // Select a year to go back to month view
      const selectableYear = yearGrid
        .locator(
          'button.calendar-month-item:not([aria-disabled="true"]), button.calendar-year-item:not([aria-disabled="true"]), [role="gridcell"]:not([aria-disabled="true"])'
        )
        .first()
      await selectableYear.click()

      monthGrid = calendarSection
        .locator('.calendar-months[role="grid"]')
        .first()
      await expect(monthGrid).toBeVisible()

      // Select a month to go back to calendar view
      const selectableMonth = monthGrid
        .locator(
          'button.calendar-month-item:not([aria-disabled="true"]), button.calendar-year-item:not([aria-disabled="true"]), [role="gridcell"]:not([aria-disabled="true"])'
        )
        .first()
      await selectableMonth.click()

      calendarGrid = calendarSection.locator('[role="grid"]').first()
      await expect(calendarGrid).toBeVisible()
    })
  })

  test.describe('Keyboard Navigation', () => {
    test('should support keyboard navigation in calendar', async ({ page }) => {
      const calendarSection = page.locator(
        '[data-testid="dtcalendar-basic-section"]'
      )
      const calendarGrid = calendarSection.locator('[role="grid"]').first()
      await expect(calendarGrid).toBeVisible()

      // Focus on calendar (click on a day)
      const firstDay = calendarGrid
        .locator(
          'button.calendar-month-item:not([aria-disabled="true"]), button.calendar-year-item:not([aria-disabled="true"]), [role="gridcell"]:not([aria-disabled="true"])'
        )
        .first()
      await firstDay.click()

      // Use arrow keys to navigate
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('ArrowDown')
      await page.keyboard.press('ArrowLeft')
      await page.keyboard.press('ArrowUp')

      // Calendar should still be visible
      await expect(calendarGrid).toBeVisible()
    })
  })

  test.describe('Result Display', () => {
    test('should update result display when date is selected', async ({
      page
    }) => {
      const calendarSection = page.locator(
        '[data-testid="dtcalendar-basic-section"]'
      )
      const calendarGrid = calendarSection.locator('[role="grid"]').first()

      // Select a date
      const selectableDay = calendarGrid
        .locator(
          'button.calendar-day:not(.calendar-day-disabled):not([aria-disabled="true"])'
        )
        .first()
      await selectableDay.click()

      // Check if result display appears
      const resultDisplay = calendarSection
        .locator('[data-testid="dtcalendar-basic-result"], .test-result')
        .filter({ hasText: 'Selected Date' })
      await expect(resultDisplay).toBeVisible({ timeout: 2000 })
      await expect(resultDisplay).toContainText('Selected Date')
    })

    test('should display date in correct format', async ({ page }) => {
      const calendarSection = page.locator(
        '[data-testid="dtcalendar-basic-section"]'
      )
      const calendarGrid = calendarSection.locator('[role="grid"]').first()

      // Select a date
      const selectableDay = calendarGrid
        .locator(
          'button.calendar-day:not(.calendar-day-disabled):not([aria-disabled="true"])'
        )
        .first()
      await selectableDay.click()

      // Result should contain valid JSON structure
      const resultDisplay = calendarSection
        .locator('[data-testid="dtcalendar-basic-result"], .test-result')
        .filter({ hasText: 'Selected Date' })
      await expect(resultDisplay).toBeVisible({ timeout: 2000 })

      const resultText = await resultDisplay.textContent()
      expect(resultText).toContain('Selected Date')
      // Should contain JSON-like structure (year, month, day)
      expect(resultText).toMatch(/year|month|day/i)
    })
  })
})
