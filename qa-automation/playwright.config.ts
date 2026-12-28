import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

const isCI = process.env.CI === 'true';

const browserConfig = {
  ...devices['Desktop Chrome'],
};

export default defineConfig({
  testDir: './tests',

  globalSetup: './global-setup.ts',

  fullyParallel: true,

  forbidOnly: isCI,

  retries: isCI ? 1 : 0,

  workers: isCI ? 1 : undefined,

  reporter: [
    ['list'],
    ['html', {
      outputFolder: 'playwright-report',
      open: 'never',
    }],
    ['json', {
      outputFile: 'results.json',
    }],
  ],

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts$/,
      use: {
        ...browserConfig,
      },
    },

    {
      name: 'chromium',
      testIgnore: [/locale\.spec\.ts$/, /auth\.setup\.ts$/],
      use: {
        ...browserConfig,
      },
      dependencies: ['setup'],
    },

    {
      name: 'chromium-ua',
      testMatch: /locale\.spec\.ts$/,
      use: {
        ...browserConfig,
        locale: 'uk-UA',
      },
    },

    {
      name: 'chromium-en',
      testMatch: /locale\.spec\.ts$/,
      use: {
        ...browserConfig,
        locale: 'en-US',
      },
    },

    {
      name: 'chromium-pl',
      testMatch: /locale\.spec\.ts$/,
      use: {
        ...browserConfig,
        locale: 'pl-PL',
      },
    },
  ],
});