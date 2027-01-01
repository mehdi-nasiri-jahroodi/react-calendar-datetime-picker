import { test, expect, type Locator } from '@playwright/test'
import { cell, openApp } from './test-helpers'

test.describe('Calendar Features', () => {
  test.beforeEach(({ page }) => openApp(page))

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

  for (const cellSize of [44, 32]) {
    test(`should fit the 12-hour times of a range with days of ${cellSize}px`, async ({
      page
    }) => {
      const section = page.getByTestId('time-range-section')
      await section.evaluate(
        (element, size) =>
          element.style.setProperty('--calendar-cell-size', `${size}px`),
        cellSize
      )
      const calendar = (await section.locator('.calendar-core').boundingBox())!
      expect(calendar.width).toBe(cellSize * 7)
      const boxes = section.getByRole('combobox')
      await expect(boxes).toHaveCount(6)
      for (const select of await boxes.all()) {
        const box = (await select.boundingBox())!
        expect(box.x).toBeGreaterThanOrEqual(calendar.x)
        expect(box.x + box.width).toBeLessThanOrEqual(
          calendar.x + calendar.width
        )
      }
    })
  }

  test.describe('Date Constraints', () => {
    test('should show disabled weekend days like other disabled days', async ({
      page
    }) => {
      const section = page.getByTestId('dtcalendar-constraints-section')
      const color = (day: string) =>
        cell(section, day).evaluate(
          (element) => getComputedStyle(element).color
        )

      // Saturday and Monday after maxDate, and a Saturday that can be selected
      const disabled = await color('28 December 2026')
      expect(await color('26 December 2026')).toBe(disabled)
      expect(await color('12 December 2026')).not.toBe(disabled)
    })

    test('should disable dates outside constraints', async ({ page }) => {
      // From 10 to 20 December 2026, without the 16th
      const section = page.getByTestId('dtcalendar-constraints-section')
      const grid = section.getByRole('grid', { name: 'December 2026' })
      await expect(grid).toBeVisible()

      const enabledDays = await grid
        .locator('.calendar-day:not([aria-disabled="true"])')
        .evaluateAll((cells) =>
          cells.map((cell) => cell.id.split('-').slice(0, 4).join('-'))
        )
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
})
