import { test, expect, type Locator } from '@playwright/test'

/** Middle of a wheel on the screen */
const centerOf = async (wheel: Locator) => {
  const box = (await wheel.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

const ITEM = 32

test.describe('Wheel time picker', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('wheel-section').scrollIntoViewIfNeeded()
  })

  test('goes from PM to AM without coming back', async ({ page }) => {
    const amPm = page.getByTestId('wheel-section').getByLabel('AM/PM').last()
    await expect(amPm).toHaveAttribute('aria-valuetext', 'PM')

    // Record every item that comes to the center
    await amPm.evaluate((wheel) => {
      const seen: (string | null)[] = []
      Object.assign(window, { seen })
      new MutationObserver(() => {
        const text = wheel.querySelector(
          '.time-wheel-face-selected'
        )!.textContent
        if (seen[seen.length - 1] !== text) seen.push(text)
      }).observe(wheel, { subtree: true, attributes: true })
    })

    const { x, y } = await centerOf(amPm)
    await page.mouse.move(x, y)
    for (const delta of [-6, -14, -10, -6, -3, -2, -1, -1, -1, -1, -1, -1]) {
      await page.mouse.wheel(0, delta)
    }

    await expect(amPm).toHaveAttribute('aria-valuetext', 'AM')
    await page.waitForTimeout(1000)
    await expect(amPm).toHaveAttribute('aria-valuetext', 'AM')
    const seen = await page.evaluate(
      () => (window as unknown as { seen: string[] }).seen
    )
    expect(seen).toEqual(['PM', 'AM'])
  })

  test('scrolls the wheel and not the page', async ({ page }) => {
    const hour = page.getByTestId('wheel-section').getByLabel('Hour').first()
    const { x, y } = await centerOf(hour)
    const scrollBefore = await page.evaluate(() => window.scrollY)
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, 120)
    await expect(hour).toHaveAttribute('aria-valuetext', '10')
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore)
  })

  test('can be dragged and clicked', async ({ page }) => {
    const minute = page
      .getByTestId('wheel-section')
      .getByLabel('Minute')
      .first()
    const { x, y } = await centerOf(minute)

    await page.mouse.click(x, y + ITEM)
    await expect(minute).toHaveAttribute('aria-valuetext', '31')
    // A drag starts from what is on the screen, so let the wheel stop first
    await page.waitForTimeout(800)

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y - ITEM, { steps: 5 })
    // Hold still, so it is not a flick
    await page.waitForTimeout(150)
    await page.mouse.up()
    await expect(minute).toHaveAttribute('aria-valuetext', '32')
  })

  test('counts every quick click', async ({ page }) => {
    const minute = page
      .getByTestId('wheel-section')
      .getByLabel('Minute')
      .first()
    const { x, y } = await centerOf(minute)
    for (let i = 0; i < 3; i++) {
      await page.mouse.click(x, y + ITEM)
      await page.waitForTimeout(100)
    }
    await expect(minute).toHaveAttribute('aria-valuetext', '33')
  })

  test('goes on after a flick, and stops on a press', async ({ page }) => {
    const minute = page
      .getByTestId('wheel-section')
      .getByLabel('Minute')
      .first()

    // Sent from inside the page, because the press has to come in time
    const flick = (pressAfter?: number) =>
      minute.evaluate(async (wheel, pressAfter) => {
        const wait = (ms: number) =>
          new Promise((resolve) => setTimeout(resolve, ms))
        const { left, top, height } = wheel.getBoundingClientRect()
        const middle = top + height / 2
        const send = (type: string, clientY: number) =>
          wheel.dispatchEvent(
            new PointerEvent(type, {
              bubbles: true,
              pointerId: 1,
              pointerType: 'touch',
              clientX: left + 10,
              clientY
            })
          )
        // Only the browser can capture a real pointer
        wheel.setPointerCapture = () => {}

        send('pointerdown', middle + 40)
        for (let i = 1; i <= 6; i++) {
          await wait(12)
          send('pointermove', middle + 40 - i * 13)
        }
        send('pointerup', middle - 38)
        await wait(0)
        const target = Number(wheel.getAttribute('aria-valuenow'))

        if (pressAfter !== undefined) {
          await wait(pressAfter)
          send('pointerdown', middle)
          send('pointerup', middle)
        }
        await wait(1000)
        return { target, end: Number(wheel.getAttribute('aria-valuenow')) }
      }, pressAfter)

    // Dragged from 30 by 2.4 items, so the rest comes from the flick
    const free = await flick()
    expect(free.target).toBeGreaterThan(33)
    expect(free.end).toBe(free.target)

    await minute.press('Home')
    await page.waitForTimeout(1000)
    const stopped = await flick(30)
    expect(stopped.end).toBeGreaterThan(0)
    expect(stopped.end).toBeLessThan(stopped.target)
  })

  test('counts a quick click after scrolling, also after an old flick', async ({
    page
  }) => {
    const minute = page
      .getByTestId('wheel-section')
      .getByLabel('Minute')
      .first()
    const { x, y } = await centerOf(minute)
    await page.mouse.move(x, y + 40)
    await page.mouse.down()
    await page.mouse.move(x, y - 40, { steps: 6 })
    await page.mouse.up()
    await page.waitForTimeout(1500)
    const before = Number(await minute.getAttribute('aria-valuenow'))
    // More than the drag itself, so it was a flick
    expect(before).toBeGreaterThan(33)

    await page.mouse.move(x, y + ITEM)
    await page.mouse.wheel(0, ITEM)
    await page.waitForTimeout(50)
    await page.mouse.click(x, y + ITEM)
    await expect(minute).toHaveAttribute(
      'aria-valuenow',
      String((before + 2) % 60)
    )
  })

  test('keeps the time when the popup closes right after scrolling', async ({
    page
  }) => {
    const picker = page.getByTestId('wheel-picker')
    const input = picker.getByRole('textbox')
    await input.click()
    await picker.locator('.calendar-day[tabindex="0"]').first().click()
    const hour = picker.getByLabel('Hour')
    await expect(hour).not.toHaveAttribute('aria-disabled', 'true')
    const before = Number(await hour.getAttribute('aria-valuenow'))

    const { x, y } = await centerOf(hour)
    await page.mouse.move(x, y)
    await page.mouse.wheel(0, ITEM)
    await page.keyboard.press('Escape')

    const expected = String((before + 1) % 24).padStart(2, '0')
    await expect(input).toHaveValue(new RegExp(` ${expected}:`))
  })
})

test.describe('Wheel time picker on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true })

  test('only an enabled wheel keeps the page from scrolling', async ({
    page
  }) => {
    await page.goto('/')
    const picker = page.getByTestId('wheel-picker')
    const client = await page.context().newCDPSession(page)

    /** Swipe down over a wheel, and get how far the page moved */
    const swipe = async (wheel: Locator) => {
      await wheel.scrollIntoViewIfNeeded()
      const { x, y } = await centerOf(wheel)
      const before = await page.evaluate(() => window.scrollY)
      const touch = (type: 'touchStart' | 'touchMove', offset: number) =>
        client.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: [{ x, y: y + offset }]
        })
      await touch('touchStart', 0)
      for (let i = 1; i <= 10; i++) {
        await touch('touchMove', i * 12)
        await page.waitForTimeout(16)
      }
      await client.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: []
      })
      await page.waitForTimeout(300)
      return Math.abs((await page.evaluate(() => window.scrollY)) - before)
    }

    const enabled = page.getByTestId('wheel-section').getByLabel('Hour').first()
    expect(await swipe(enabled)).toBe(0)

    await picker.getByRole('textbox').click()
    const disabled = picker.getByLabel('Hour')
    await expect(disabled).toHaveAttribute('aria-disabled', 'true')
    expect(await swipe(disabled)).toBeGreaterThan(20)
  })
})
