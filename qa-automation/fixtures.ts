
import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { LoginPage } from './pageObjects/LoginPage';
import { AddRecipePage } from './pageObjects/AddRecipePage';
import path from 'node:path';
import type { Connection } from 'mysql2/promise';
import { createDbConnection } from './db/db-client';

import { generateApiUser } from './tests/helpers/unique-data';
import {
  registerApiUser,
  loginApiUser,
} from './tests/helpers/api-auth';
import { cleanupApiUser } from './tests/helpers/api-cleanup';

import type { RegisterRequest } from './types/api';

type AuthenticatedApiUser = RegisterRequest & {
  id: number;
  accessToken: string;
  headers: {
    Authorization: string;
  };
};

type Fixtures = {
  loginPage: LoginPage;
  authenticatedPage: Page;
  addRecipePage: AddRecipePage;
  db: Connection;
  apiUser: RegisterRequest;
  authenticatedApi: AuthenticatedApiUser;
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

  // API test user with automatic cleanup
  apiUser: async ({ db }, use) => {
    const user = generateApiUser();

    try {
      await use(user);
    } finally {
      await cleanupApiUser(db, user.email);
    }
  },

  // Authenticated API user
  authenticatedApi: async ({ request, apiUser }, use) => {
    const registeredUser = await registerApiUser(
      request,
      apiUser
    );

    const accessToken = await loginApiUser(request, {
      email: apiUser.email,
      password: apiUser.password,
    });

    await use({
      ...apiUser,
      id: registeredUser.data.id,
      accessToken,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  },
});

export { expect };