import { test, expect } from '../fixtures';

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test.describe('User registration', () => {
  test.beforeEach(async ({ registerPage }) => {
    await registerPage.open();
  });

  test('UI-001 User can register with valid data', async ({
    page,
    registerPage,
    header,
    apiUser,
  }) => {
    await test.step('Register a new user', async () => {
      await registerPage.register(apiUser);
    });

    await test.step('Verify successful registration', async () => {
      await expect(page).toHaveURL(/\/$/);

      await expect(header.profileLink).toBeVisible();
      await expect(header.addRecipeLink).toBeVisible();

      await expect(
        header.userName(apiUser.name)
      ).toBeVisible();

      await expect(header.loginLink).toHaveCount(0);
    });
  });

  test('UI-002 Registration fails when name is empty', async ({
    page,
    registerPage,
    header,
    apiUser,
  }) => {
    await test.step('Register without a name', async () => {
      await registerPage.register({
        ...apiUser,
        name: '',
      });
    });

    await test.step('Verify name validation error', async () => {
      await expect(
        registerPage.nameRequiredError
      ).toBeVisible();

      await expect(page).toHaveURL(/\/auth\/register$/);

      await expect(header.loginLink).toBeVisible();
      await expect(header.profileLink).toHaveCount(0);
    });
  });
});