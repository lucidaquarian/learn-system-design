import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.SMOKE_PORT ?? 3210);

/**
 * Some environments ship a Chromium that does not match the build this
 * Playwright version would download — a CI image with browsers baked in, for
 * instance. Point at it when it is there; otherwise let Playwright resolve its
 * own, which is what happens on a normal development machine.
 */
const PROVIDED_CHROMIUM =
  process.env.PLAYWRIGHT_CHROMIUM_PATH ??
  join(process.env.PLAYWRIGHT_BROWSERS_PATH ?? '/opt/pw-browsers', 'chromium');
const executablePath = existsSync(PROVIDED_CHROMIUM) ? PROVIDED_CHROMIUM : undefined;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: 2,
  reporter: process.env.CI ? [['list']] : [['list']],
  timeout: 45_000,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: /mobile\.smoke\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
      },
    },
    {
      // A separate project rather than a viewport tweak, so the phone-width
      // checks run without doubling the desktop suite across every lesson.
      name: 'mobile',
      testMatch: /mobile\.smoke\.spec\.ts/,
      use: {
        ...devices['Pixel 7'],
        ...(executablePath ? { launchOptions: { executablePath } } : {}),
      },
    },
  ],
  webServer: {
    // The smoke test runs against a production build, which is the only way it
    // exercises the same static generation path CI and deploys use.
    command: `pnpm exec next start --port ${PORT} --hostname 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
