# Playwright E2E Tests

This directory contains end-to-end tests for the React Calendar DateTime Picker library using Playwright.

## Test Structure

The tests are organized into the following files:

- **`example.spec.ts`** - Basic smoke tests to verify the setup is working
- **`dtpicker.spec.ts`** - Tests for the DtPicker component (date picker with input field)
- **`dtcalendar.spec.ts`** - Tests for the DtCalendar component (standalone calendar)
- **`calendar-systems.spec.ts`** - Tests for different calendar systems (Gregorian, Jalali)
- **`calendar-features.spec.ts`** - Tests for various calendar features (weekends, constraints, etc.)
- **`wheel-time-picker.spec.ts`** - Tests for the wheel time picker
- **`focus.spec.ts`** - Tests for the keyboard focus, in every browser and React version
- **`focus-helpers.ts`** - Utility functions for the focus tests
- **`test-helpers.ts`** - Utility functions for common test operations

## Running Tests

### Run all E2E tests

```bash
pnpm run test:e2e
```

### Run tests in UI mode (interactive)

```bash
pnpm run test:e2e:ui
```

### Run tests in headed mode (see browser)

```bash
pnpm run test:e2e:headed
```

### Run tests in debug mode

```bash
pnpm run test:e2e:debug
```

### Run a specific test file

```bash
npx playwright test tests/e2e/dtpicker.spec.ts
```

### Run tests matching a pattern

```bash
npx playwright test --grep "should select a day"
```

## Browsers and React Versions

The focus depends on when a browser and React run effects and timers. So `focus.spec.ts` runs in Chromium, Firefox and WebKit, each with:

- `react19` - React 19
- `react18` - React 18 with `createRoot`
- `react18-legacy` - React 18 with `ReactDOM.render`, which renders after every update in a native event listener

The other tests only run in Chromium with React 19.

```bash
# Install the browsers once
npx playwright install chromium firefox webkit

# One browser and React version
npx playwright test --project=webkit-react18-legacy

# Look for a bug that only happens sometimes
npx playwright test focus.spec.ts --repeat-each=10

# All tests, in every browser and React version
E2E_ALL=1 pnpm run test:e2e
```

The servers use the ports 5005 to 5007. Set `E2E_PORT` to use other ports, such as to test two branches at the same time. React 18 is installed in `tests/react18`.

## Test Helpers

`test-helpers.ts` has:

- `openApp(page)` - Open the test app on December 9, 2026 (18 Azar 1405)
- `grid(container, name)` - A month, such as "December 2026"
- `cell(container, name)` - A day, such as "15 December 2026"
- `expectValue(page, testId, value)` - Check the value that `onChange` gave

## Writing New Tests

When writing new tests:

1. **Fix the date** - Start with `openApp`, so you know which days are shown
2. **Check exact values** - "Something is visible" or "the text changed" also passes when the wrong day is shown. See the [rules for new tests](../README.md#rules-for-new-tests)
3. **Use semantic selectors** - Prefer ARIA attributes (`role`, `aria-label`) over CSS classes
4. **Wait for elements** - Always wait for elements to be visible before interacting
5. **Test user flows** - Focus on testing actual user interactions rather than implementation details
6. **Keep tests independent** - Each test should be able to run independently
7. **Use descriptive test names** - Test names should clearly describe what is being tested

### Example Test

```typescript
import { test, expect } from '@playwright/test'
import { cell, openApp } from './test-helpers'

test('should select a date and close', async ({ page }) => {
  await openApp(page)
  const input = page
    .getByTestId('dtpicker-gregorian-container')
    .getByRole('textbox')

  await input.click()
  await cell(page.getByRole('dialog'), '15 December 2026').click()
  await expect(input).toHaveValue('2026/12/15')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
```

## Debugging Tests

### View Test Execution

```bash
pnpm run test:e2e:ui
```

### Debug a Specific Test

```bash
pnpm run test:e2e:debug -- tests/e2e/dtpicker.spec.ts
```

### Take Screenshots on Failure

Screenshots are automatically taken on test failure. They are saved in `test-results/` directory.

### View Test Traces

Traces are collected on first retry. View them with:

```bash
npx playwright show-trace test-results/trace.zip
```

## CI/CD

Tests run automatically in CI environments. The Playwright config includes:

- Automatic retries (2 retries on CI)
- HTML report generation
- GitHub Actions integration
- Automatic dev server startup

## Troubleshooting

### Tests Fail to Start

- Ensure the test app dependencies are installed: `cd tests/e2e-app && pnpm install`
- Check that port 5005 is available
- Verify the library is built: `pnpm run build`

### Flaky Tests

- Increase timeouts for slow operations
- Use `waitFor` instead of fixed `waitForTimeout`
- Ensure elements are fully loaded before interacting

### Modal Not Opening

- Check that the picker input is visible and clickable
- Verify the calendar modal selector matches the component structure
- Check browser console for errors

## Best Practices

1. **Isolation** - Each test should be independent and not rely on other tests
2. **Cleanup** - Tests should clean up after themselves (though Playwright handles this)
3. **Selectors** - Use stable selectors (ARIA attributes, test IDs) over CSS classes
4. **Timeouts** - Use appropriate timeouts for async operations
5. **Assertions** - Make assertions specific and meaningful
6. **Documentation** - Comment complex test logic
