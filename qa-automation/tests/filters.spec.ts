
import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';

import { HomePage } from '../pageObjects/HomePage';
import { loginApiUser } from './helpers/api-auth';
import { createApiRecipe } from './helpers/api-recipes';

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

function waitForFilteredRecipes(
  page: Page,
  category: string,
  ingredient: string
) {
  return page.waitForResponse(response => {
    const url = new URL(response.url());

    return (
      url.pathname === '/api/recipes' &&
      response.request().method() === 'GET' &&
      response.status() === 200 &&
      (url.searchParams.get('category') || '') === category &&
      (url.searchParams.get('ingredient') || '') === ingredient &&
      Number(url.searchParams.get('page') || '1') === 1
    );
  });
}

async function verifyFilteredCatalog(
  homePage: HomePage,
  body: RecipesListResponseBody
): Promise<void> {
  const recipes = body.data.data;

  expect(recipes.length).toBeGreaterThan(0);

  await expect(
    homePage.recipeCards
  ).toHaveCount(recipes.length);

  await expect(
    homePage.recipeTitles
  ).toHaveText(
    recipes.map(recipe => recipe.title)
  );

  const total = body.data.totalItems;

  await expect(
    homePage.recipeCount
  ).toHaveText(
    `${total} ${total === 1 ? 'recipe' : 'recipes'}`
  );

  await expect(
    homePage.noResultsMessage
  ).toHaveCount(0);
}

test.describe('Recipe filters', () => {
  test.beforeEach(async ({
    apiRequest,
    registeredUiUser,
  }, testInfo) => {
    await test.step('Prepare independent recipe data via API', async () => {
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

      expect(recipe.data.category).toBe('Soup');

      expect(
        recipe.data.ingredients.some(
          item => item.name === 'Egg'
        )
      ).toBe(true);
    });
  });

  test('UI-009 User can filter recipes by category', async ({
    page,
  }) => {
    const homePage = new HomePage(page);
    const category = 'Soup';

    await homePage.open();

    await expect(
      homePage.recipeCards.first()
    ).toBeVisible();

    await test.step('Select recipe category', async () => {
      const responsePromise = waitForFilteredRecipes(
        page,
        category,
        ''
      );

      await homePage.selectCategory(category);

      const response = await responsePromise;

      const body: RecipesListResponseBody =
        await response.json();

      expect(body.data.data.length).toBeGreaterThan(0);

      for (const recipe of body.data.data) {
        expect(recipe.category).toBe(category);
      }

      await verifyFilteredCatalog(homePage, body);
    });

    await expect(
      homePage.categoryFilter
    ).toContainText(category);

    await expect(
      homePage.resetFiltersButton
    ).toBeEnabled();
  });

  test('UI-010 User can filter recipes by ingredient', async ({
    page,
  }) => {
    const homePage = new HomePage(page);
    const ingredient = 'Egg';

    await homePage.open();

    await expect(
      homePage.recipeCards.first()
    ).toBeVisible();

    await test.step('Select recipe ingredient', async () => {
      const responsePromise = waitForFilteredRecipes(
        page,
        '',
        ingredient
      );

      await homePage.selectIngredient(ingredient);

      const response = await responsePromise;

      const body: RecipesListResponseBody =
        await response.json();

      expect(body.data.data.length).toBeGreaterThan(0);

      // Backend uses SQL LIKE '%ingredient%'.
      // Ingredient filtering supports partial matches.
      for (const recipe of body.data.data) {
        expect(
          recipe.ingredients.some(
            item =>
              item.name.toLowerCase().includes(
                ingredient.toLowerCase()
              )
          ),
          `Recipe "${recipe.title}" must contain an ingredient matching "${ingredient}"`
        ).toBe(true);
      }

      await verifyFilteredCatalog(homePage, body);
    });

    await expect(
      homePage.ingredientFilter
    ).toContainText(ingredient);

    await expect(
      homePage.resetFiltersButton
    ).toBeEnabled();
  });

  test('UI-011 User can reset recipe filters', async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.open();

    await expect(
      homePage.recipeCards.first()
    ).toBeVisible();

    await test.step('Apply category filter', async () => {
      const responsePromise = waitForFilteredRecipes(
        page,
        'Soup',
        ''
      );

      await homePage.selectCategory('Soup');

      const response = await responsePromise;

      const body: RecipesListResponseBody =
        await response.json();

      await verifyFilteredCatalog(homePage, body);

      await expect(
        homePage.resetFiltersButton
      ).toBeEnabled();
    });

    await test.step('Apply ingredient filter', async () => {
      const responsePromise = waitForFilteredRecipes(
        page,
        'Soup',
        'Egg'
      );

      await homePage.selectIngredient('Egg');

      const response = await responsePromise;

      const body: RecipesListResponseBody =
        await response.json();

      for (const recipe of body.data.data) {
        expect(recipe.category).toBe('Soup');

        expect(
          recipe.ingredients.some(
            item => item.name.toLowerCase().includes('egg')
          )
        ).toBe(true);
      }

      await verifyFilteredCatalog(homePage, body);
    });

    await test.step('Reset all filters', async () => {
      const responsePromise = waitForFilteredRecipes(
        page,
        '',
        ''
      );

      await homePage.resetFilters();

      const response = await responsePromise;

      const body: RecipesListResponseBody =
        await response.json();

      await verifyFilteredCatalog(homePage, body);
    });

    await test.step('Verify default filter state', async () => {
      await expect(
        homePage.categoryFilter
      ).toContainText('Category');

      await expect(
        homePage.ingredientFilter
      ).toContainText('Ingredient');

      await expect(
        homePage.resetFiltersButton
      ).toBeDisabled();

      await expect(
        homePage.catalogHeading
      ).toBeVisible();

      await expect(
        homePage.previousPageButton
      ).toBeDisabled();
    });
  });
});