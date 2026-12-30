import { test, expect } from '../fixtures';
import { HomePage } from '../pageObjects/HomePage';

import type {
  RecipesListResponseBody,
} from '../types/api';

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

test('UI-007 User can view the recipe catalog', async ({
  page,
}) => {
  const homePage = new HomePage(page);

  await test.step('Open the recipe catalog', async () => {
    const responsePromise = page.waitForResponse(response => {
      const url = new URL(response.url());

      return (
        url.pathname === '/api/recipes' &&
        response.request().method() === 'GET' &&
        response.status() === 200 &&
        Number(url.searchParams.get('page') || '1') === 1
      );
    });

    await homePage.open();

    const response = await responsePromise;

    const body: RecipesListResponseBody =
      await response.json();

    const recipes = body.data.data;
    const total = body.data.totalItems;

    expect(recipes.length).toBeGreaterThan(0);

    await expect(
      homePage.heroHeading
    ).toBeVisible();

    await expect(
      homePage.catalogHeading
    ).toBeVisible();

    await expect(
      homePage.recipeCards
    ).toHaveCount(recipes.length);

    await expect(
      homePage.recipeTitles
    ).toHaveText(
      recipes.map(recipe => recipe.title)
    );

    await expect(
      homePage.recipeCount
    ).toHaveText(
      `${total} ${total === 1 ? 'recipe' : 'recipes'}`
    );

    await expect(
      homePage.noResultsMessage
    ).toHaveCount(0);
  });

  await test.step('Verify default catalog controls', async () => {
    await expect(
      homePage.searchInput
    ).toBeVisible();

    await expect(
      homePage.searchInput
    ).toHaveValue('');

    await expect(
      homePage.searchButton
    ).toBeVisible();

    await expect(
      homePage.categoryFilter
    ).toContainText('Category');

    await expect(
      homePage.ingredientFilter
    ).toContainText('Ingredient');

    await expect(
      homePage.resetFiltersButton
    ).toBeDisabled();
  });
});