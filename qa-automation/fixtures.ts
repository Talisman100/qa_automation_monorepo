import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { LoginPage } from './pageObjects/LoginPage';
import { AddRecipePage } from './pageObjects/AddRecipePage';
import path from 'node:path';
import type { Connection } from 'mysql2/promise';
import { createDbConnection } from './db/db-client';

type Fixtures = {
  loginPage: LoginPage;
  authenticatedPage: Page;
  addRecipePage: AddRecipePage;
  db: Connection;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  authenticatedPage: async ({ browser, baseURL }, use) => {
    const context = await browser.newContext({
      baseURL,
      storageState: path.join(
        __dirname,
        'playwright/.auth/user.json'
      ),
    });

    try {
      const page = await context.newPage();

      await page.goto('/');

      await expect(
        page.getByText('My Profile', { exact: true })
      ).toBeVisible();

      await use(page);
    } finally {
      await context.close();
    }
  },

  addRecipePage: async ({ authenticatedPage }, use) => {
    const addRecipePage = new AddRecipePage(
      authenticatedPage
    );

    await addRecipePage.open();

    await use(addRecipePage);
  },

  db: async ({}, use) => {
    const connection = await createDbConnection();

    try {
      await use(connection);
    } finally {
      await connection.end();
    }
  },
});

export { expect };
