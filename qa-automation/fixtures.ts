import { test as base, expect } from '@playwright/test';
import type {
  Page,
  APIRequestContext,
} from '@playwright/test';

import { LoginPage } from './pageObjects/LoginPage';
import { RegisterPage } from './pageObjects/RegisterPage';
import { AddRecipePage } from './pageObjects/AddRecipePage';
import { HeaderComponent } from './pageObjects/HeaderComponent';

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
  registerPage: RegisterPage;
  header: HeaderComponent;
  authenticatedPage: Page;
  addRecipePage: AddRecipePage;
  db: Connection;
  apiRequest: APIRequestContext;
  apiUser: RegisterRequest;
  authenticatedApi: AuthenticatedApiUser;
  registeredUiUser: RegisterRequest;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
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
      const header = new HeaderComponent(page);

      await page.goto('/');

      await expect(header.profileLink).toBeVisible();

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

  // Independent backend request context
  apiRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL:
        process.env.API_BASE_URL ||
        'http://localhost:4040',
      storageState: {
        cookies: [],
        origins: [],
      },
    });

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  // Unique test user with automatic cleanup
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

  // Registered user for independent UI login tests
  registeredUiUser: async ({ apiRequest, apiUser }, use) => {
    await registerApiUser(apiRequest, apiUser);

    await use(apiUser);
  },
});

export { expect };