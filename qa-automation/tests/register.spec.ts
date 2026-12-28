import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { RegisterPage } from '../pageObjects/RegisterPage';

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test.describe('User registration', () => {
  let registerPage: RegisterPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page);
    await registerPage.open();
  });

  test('User can register with valid data', async ({ page }) => {
    const uniqueId = randomUUID();
    const name = `QA User ${uniqueId.slice(0, 8)}`;
    const email = `qa.${uniqueId}@example.com`;
    const password = 'TestPassword123!';

    await test.step('Fill registration form', async () => {
      await registerPage.fillName(name);
      await registerPage.fillEmail(email);
      await registerPage.fillPassword(password);
      await registerPage.fillRepeatPassword(password);
      await registerPage.acceptTerms();
    });

    await test.step('Submit registration form', async () => {
      await registerPage.submit();
    });

    await test.step('Verify successful registration', async () => {
      await expect(page).toHaveURL(/\/$/);

      await expect(
        page.getByText('My Profile', { exact: true })
      ).toBeVisible();

      await expect(
        page.getByText('Add Recipe', { exact: true })
      ).toBeVisible();

      await expect(
        page.getByText(name, { exact: true })
      ).toBeVisible();
    });
  });

  test('Registration fails when name is empty', async ({ page }) => {
    const email = `qa.${randomUUID()}@example.com`;
    const password = 'TestPassword123!';

    await test.step('Fill form without name', async () => {
      await registerPage.fillName('');
      await registerPage.fillEmail(email);
      await registerPage.fillPassword(password);
      await registerPage.fillRepeatPassword(password);
      await registerPage.acceptTerms();
    });

    await test.step('Submit registration form', async () => {
      await registerPage.submit();
    });

    await test.step('Verify name validation error', async () => {
      await expect(
        page.getByText('Name is required', { exact: true })
      ).toBeVisible();

      await expect(page).toHaveURL(/\/auth\/register$/);
    });
  });
});