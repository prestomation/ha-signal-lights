import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright config for the Signal Lights browser tests.
 *
 * Drives a real Chromium against the Home Assistant Docker container
 * (`bash scripts/e2e-up.sh` starts it). global-setup completes onboarding as Alex
 * (an admin), adds Sam (a user who is not an admin) and writes a storage state for each.
 */
const HA_URL = process.env.HA_URL || 'http://localhost:8123';

const chromium = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 900 },
  // CHROMIUM_EXEC points at a Chromium that is installed already (unset in CI).
  ...(process.env.CHROMIUM_EXEC ? { launchOptions: { executablePath: process.env.CHROMIUM_EXEC } } : {}),
};

export default defineConfig({
  testDir: './tests',
  globalSetup: require.resolve('./global-setup'),
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: HA_URL,
    storageState: './.auth/state.json',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [{ name: 'desktop', use: chromium }],
});
