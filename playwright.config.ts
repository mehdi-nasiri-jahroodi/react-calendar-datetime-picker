import { defineConfig, devices } from '@playwright/test'

const browsers = {
  chromium: devices['Desktop Chrome'],
  firefox: devices['Desktop Firefox'],
  webkit: devices['Desktop Safari']
}

// Every target has its own server. "18-legacy" is ReactDOM.render, which
// React 19 removed. Updates and effects run at other moments there.
const firstPort = Number(process.env.E2E_PORT ?? 5005)
const reactTargets = ['19', '18', '18-legacy'].map((target, index) => ({
  target,
  url: `http://localhost:${firstPort + index}`
}))

// The focus depends on timing, so its tests run everywhere. The other tests
// only run in Chromium with React 19, or everywhere with E2E_ALL=1.
const projects = Object.entries(browsers).flatMap(([browser, device]) =>
  reactTargets.map(({ target, url }) => ({
    name: `${browser}-react${target}`,
    use: { ...device, baseURL: url },
    testMatch:
      process.env.E2E_ALL || (browser === 'chromium' && target === '19')
        ? '**/*.spec.ts'
        : '**/focus.spec.ts'
  }))
)

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: process.env.CI
    ? [['html'], ['list'], ['github']]
    : [['html'], ['list']],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    /* Screenshot on failure */
    screenshot: 'only-on-failure'
  },

  projects,

  /* Run the dev servers before starting the tests */
  webServer: reactTargets.map(({ target, url }, index) => ({
    command: 'pnpm exec vite',
    cwd: './tests/e2e-app',
    env: { REACT_TARGET: target, PORT: String(firstPort + index) },
    url,
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
    stdout: 'ignore' as const,
    stderr: 'pipe' as const
  }))
})
