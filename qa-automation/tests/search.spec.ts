import { test, expect } from '../fixtures';
import { HomePage } from '../pageObjects/HomePage';
import { randomUUID } from 'node:crypto';

import { loginApiUser } from './helpers/api-auth';
import { createApiRecipe } from './helpers/api-recipes';

test.use({
  viewport: {
    width: 1600,
    height: 1000,
  },
  storageState: {
    cookies: [],
    origins: [],
  },
});

test.describe('Recipe search', () => {
  test('UI-008 User can search recipes by title', async ({
    page,
    apiRequest,
    registeredUiUser,
  }, testInfo) => {
    const homePage = new HomePage(page);

    const accessToken = await loginApiUser(
      apiRequest,
      {
        email: registeredUiUser.email,
        password: registeredUiUser.password,
      }
    );

    const recipe = await createApiRecipe(
      apiRequest,
      {
        Authorization: `Bearer ${accessToken}`,
      },
      testInfo.workerIndex
    );

    const title = recipe.data.title;

    await test.step('Open recipe catalog', async () => {
      await homePage.open();

      await expect(
        homePage.recipeCards.first()
      ).toBeVisible();
    });

    await test.step('Search for the created recipe', async () => {
      await homePage.search(title);
    });

    await test.step('Verify search results', async () => {
      await expect(
        homePage.searchResultsHeading(title)
      ).toBeVisible();

      await expect(
        homePage.recipeTitle(title)
      ).toBeVisible();

      await expect(
        homePage.recipeCards
      ).toHaveCount(1);

      await expect(
        homePage.recipeCount
      ).toHaveText('1 recipe');

      await expect(
        homePage.noResultsMessage
      ).toHaveCount(0);
    });
  });

  test('UI-012 Search displays a message when no recipes match', async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    const query = `NoRecipe-${randomUUID()}`;

    await test.step('Open recipe catalog', async () => {
      await homePage.open();

      await expect(
        homePage.recipeCards.first()
      ).toBeVisible();
    });

    await test.step('Search for a nonexistent recipe', async () => {
      await homePage.search(query);
    });

    await test.step('Verify empty search results', async () => {
      await expect(
        homePage.searchResultsHeading(query)
      ).toBeVisible();

      await expect(
        homePage.noResultsMessage
      ).toBeVisible();

      await expect(
        homePage.recipeCards
      ).toHaveCount(0);

      await expect(
        homePage.recipeCount
      ).toHaveCount(0);

      await expect(
        homePage.nextPageButton
      ).toHaveCount(0);
    });
  });
});