
import { test, expect } from '../fixtures';

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test.describe('User login', () => {
  test('UI-003 User can log in with valid credentials', async ({
    page,
    loginPage,
    header,
    registeredUiUser,
  }) => {
    await test.step('Open login page', async () => {
      await loginPage.open();
      await expect(loginPage.heading).toBeVisible();
    });

    await test.step('Log in with valid credentials', async () => {
      await loginPage.login(
        registeredUiUser.email,
        registeredUiUser.password
      );
    });

    await test.step('Verify successful login', async () => {
      await expect(page).toHaveURL(/\/$/);
      await expect(header.profileLink).toBeVisible();
      await expect(header.addRecipeLink).toBeVisible();

      await expect(
        header.userName(registeredUiUser.name)
      ).toBeVisible();

      await expect(header.loginLink).toHaveCount(0);
    });
  });

  test('UI-004 Login fails with an incorrect password', async ({
    page,
    loginPage,
    header,
    registeredUiUser,
  }) => {
    await test.step('Open login page', async () => {
      await loginPage.open();
    });

    await test.step('Log in with an incorrect password', async () => {
      await loginPage.login(
        registeredUiUser.email,
        'WrongPassword123!'
      );
    });

    await test.step('Verify login error', async () => {
      await expect(
        loginPage.invalidCredentialsError
      ).toBeVisible();

      await expect(page).toHaveURL(/\/auth\/login$/);
      await expect(header.loginLink).toBeVisible();
      await expect(header.profileLink).toHaveCount(0);
      await expect(header.addRecipeLink).toHaveCount(0);
    });
  });
});