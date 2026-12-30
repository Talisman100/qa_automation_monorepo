import { test, expect } from '../fixtures';

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test('UI-006 User can log out successfully', async ({
  page,
  loginPage,
  header,
  registeredUiUser,
}) => {
  await test.step('Log in with an independent account', async () => {
    await loginPage.open();

    await loginPage.login(
      registeredUiUser.email,
      registeredUiUser.password
    );

    await expect(header.profileLink).toBeVisible();

    await expect(
      header.userName(registeredUiUser.name)
    ).toBeVisible();
  });

  await test.step('Open logout confirmation', async () => {
    await header.openLogoutDialog();

    await expect(header.logoutDialog).toBeVisible();
    await expect(header.logoutHeading).toBeVisible();
  });

  await test.step('Cancel logout', async () => {
    await header.cancelLogout();

    await expect(header.logoutDialog).toBeHidden();
    await expect(header.profileLink).toBeVisible();
  });

  await test.step('Confirm logout', async () => {
    await header.logout();
  });

  await test.step('Verify guest state', async () => {
    await expect(page).toHaveURL(/\/$/);
    await expect(header.logoutDialog).toBeHidden();

    await expect(header.loginLink).toBeVisible();
    await expect(header.registerLink).toBeVisible();

    await expect(header.profileLink).toHaveCount(0);
    await expect(header.addRecipeLink).toHaveCount(0);
  });

  await test.step('Verify logout persists after reload', async () => {
    await page.reload();

    await expect(header.loginLink).toBeVisible();
    await expect(header.registerLink).toBeVisible();
    await expect(header.profileLink).toHaveCount(0);
  });
});