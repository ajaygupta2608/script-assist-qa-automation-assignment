import { defineConfig, devices } from '@playwright/test';
import { env } from './src/config/env';
import { selectedApps } from './src/config/apps';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000, // max time per test
  expect: { timeout: 5_000 }, // max time per assertion
  fullyParallel: true,
  forbidOnly: env.isCI, // fail CI if test.only is left behind
  retries: env.isCI ? 2 : 0, // retry only on CI
  workers: env.isCI ? 2 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    testIdAttribute: 'data-test', // Sauce Demo uses data-test, not data-testid
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'triage',
      testDir: './tests/triage',
      use: { ...devices['Desktop Chrome'], baseURL: env.uiBaseUrl },
    },
    // One UI project per app, generated from src/config/apps.ts

    //  {
    //   name: 'ui',
    //   testDir: './tests/ui',
    //   use: { ...devices['Desktop Chrome'], baseURL: env.uiBaseUrl },
    // },
    ...selectedApps().map((app) => ({
      name: app.name,
      testDir: app.testDir,
      use: { ...devices['Desktop Chrome'], baseURL: app.baseUrl },
    })),
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiBaseUrl },
    },
  ],
});
