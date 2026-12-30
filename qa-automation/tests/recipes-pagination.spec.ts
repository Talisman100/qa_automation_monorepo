import { test, expect } from '../fixtures';
import { HomePage } from '../pageObjects/HomePage';

import type {
  RecipeData,
  RecipesListResponseBody,
} from '../types/api';

function buildMockRecipe(index: number): RecipeData {
  return {
    id: index,
    title: `Mock Recipe ${index}`,
    description: 'Recipe for pagination testing',
    category: 'Dessert',
    owner_id: 1,
    area: 'Ukraine',
    time: '30',
    calories: 200,
    instructions: 'Test cooking instructions',
    thumb: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ingredients: [
      {
        id: '640c2dd963a319ea671e3820',
        name: 'Egg',
        desc: null,
        img: null,
        measure: '100 g',
      },
    ],
  };
}

const mockRecipes = Array.from(
  { length: 12 },
  (_, index) => buildMockRecipe(index + 1)
);

test.use({
  storageState: {
    cookies: [],
    origins: [],
  },
});

test('UI-013 Recipes pagination with mocked API response', async ({
  page,
}) => {
  const homePage = new HomePage(page);

  await page.route(
    url => url.pathname === '/api/recipes',
    async route => {
      const url = new URL(route.request().url());

      const currentPage = Number(
        url.searchParams.get('page') || '1'
      );

      const response: RecipesListResponseBody = {
        status: 200,
        message: 'Successfully found recipes!',
        data: {
          data: currentPage === 1
            ? mockRecipes
            : [buildMockRecipe(13)],
          page: currentPage,
          perPage: 12,
          totalItems: 13,
          totalPages: 2,
          hasNextPage: currentPage === 1,
          hasPreviousPage: currentPage === 2,
        },
      };

      await route.fulfill({
        status: 200,
        json: response,
      });
    }
  );

  await test.step('Verify first page', async () => {
    await homePage.open();

    await expect(homePage.recipeCards).toHaveCount(12);
    await expect(homePage.recipeCount).toHaveText('13 recipes');

    await expect(homePage.pageButton(1)).toBeVisible();
    await expect(homePage.pageButton(2)).toBeVisible();
    await expect(homePage.pageButton(3)).toHaveCount(0);

    await expect(homePage.previousPageButton).toBeDisabled();
    await expect(homePage.nextPageButton).toBeEnabled();

    await expect(
      homePage.recipeTitle('Mock Recipe 1')
    ).toBeVisible();
  });

  await test.step('Navigate to the second page', async () => {
    await homePage.goToPage(2);

    await expect(homePage.recipeCards).toHaveCount(1);

    await expect(
      homePage.recipeTitle('Mock Recipe 13')
    ).toBeVisible();

    await expect(
      homePage.recipeTitle('Mock Recipe 1')
    ).toHaveCount(0);

    await expect(homePage.nextPageButton).toBeDisabled();
    await expect(homePage.previousPageButton).toBeEnabled();
  });

  await test.step('Return to the first page', async () => {
    await homePage.goToPreviousPage();

    await expect(homePage.recipeCards).toHaveCount(12);

    await expect(
      homePage.recipeTitle('Mock Recipe 1')
    ).toBeVisible();

    await expect(homePage.previousPageButton).toBeDisabled();
  });
});