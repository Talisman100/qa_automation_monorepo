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
      testIgnore: [
        /auth\.setup\.ts$/,
        /\.api\.spec\.ts$/,
      ],
      use: {
        ...browserConfig,
      },
      dependencies: ['setup'],
    },

    {
      name: 'api',
      testMatch: /\.api\.spec\.ts$/,
      use: {
        baseURL: process.env.API_BASE_URL || 'http://localhost:4040',
        storageState: {
          cookies: [],
          origins: [],
        },
      },
    },
  ],
});