import { test, expect } from '../fixtures';
import { HeaderComponent } from '../pageObjects/HeaderComponent';

test('User should be authorized using saved storage state', async ({
  authenticatedPage,
}) => {
  const header = new HeaderComponent(authenticatedPage);

  await expect(header.profileLink).toBeVisible();
  await expect(header.addRecipeLink).toBeVisible();
  await expect(header.loginLink).toHaveCount(0);
});