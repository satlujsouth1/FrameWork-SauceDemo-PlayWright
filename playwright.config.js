import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

// ---------- Feature 2: environments ----------
// Picks env/.env.<TEST_ENV> (default: prod). Example: npm run test:qa
const TEST_ENV = process.env.TEST_ENV || 'prod';
dotenv.config({ path: `env/.env.${TEST_ENV}` });

// ---------- Feature 1: log in once ----------
// tests/setup/auth.setup.js logs in and saves the session here; other tests reuse it
export const AUTH_FILE = '.auth/standard-user.json';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  // HTML report (open with: npm run report) + console output
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
  ],
  outputDir: 'test-results',

  // Settings shared by every test
  use: {
    baseURL: process.env.BASE_URL || 'https://www.saucedemo.com',
    headless: true,
    screenshot: 'on',
    video: 'on',
    trace: 'on',
    actionTimeout: 10_000,
  },

  projects: [
    // Runs first: logs in once and saves the session
    {
      name: 'setup',
      testMatch: /.*\.setup\.js/,
    },
    // Functional, data-driven and accessibility tests in Chrome
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: AUTH_FILE },
      dependencies: ['setup'],
      testIgnore: /(visual|setup)\//,
    },
    // Functional and data-driven tests in Firefox (accessibility runs in Chrome only)
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: AUTH_FILE },
      dependencies: ['setup'],
      testIgnore: /(visual|setup|accessibility)\//,
    },
    // webkit
        {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: AUTH_FILE },
      dependencies: ['setup'],
      testIgnore: /(visual|setup|accessibility)\//,
    },
    // Visual tests only in Chrome, fixed window size, so screenshots stay stable
    {
      name: 'visual',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
        storageState: AUTH_FILE,
      },
      dependencies: ['setup'],
      testMatch: /visual\/.*\.spec\.js/,
    },
  ],
});
