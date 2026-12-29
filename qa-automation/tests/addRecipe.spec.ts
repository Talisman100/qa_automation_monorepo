import { test, expect } from '../fixtures';
import { generateRecipe } from './helpers/recipeData';
import type { RecipeData } from '../types/api';

interface RecipeDetailsResponseBody {
  status: number;
  message: string;
  data: RecipeData;
}

const API_BASE_URL =
  process.env.API_BASE_URL || 'http://localhost:4040/api';

test('User should successfully create a new recipe', async ({
  addRecipePage,
  authenticatedPage,
  request,
}, testInfo) => {
  const recipe = generateRecipe(testInfo.workerIndex);

  await test.step('Create recipe through UI', async () => {
    await addRecipePage.createRecipe(recipe);
  });

  await test.step('Verify created recipe in UI', async () => {
    await expect(authenticatedPage).toHaveURL(
      /\/recipes\/\d+$/,
      { timeout: 15000 }
    );

    await expect(
      authenticatedPage.getByRole('heading', {
        name: recipe.title,
        exact: true,
      })
    ).toBeVisible();
  });

  const recipeId = Number(
    authenticatedPage.url().split('/').pop()
  );

  await test.step('Verify created recipe through API', async () => {
    const response = await request.get(
      `${API_BASE_URL}/recipes/${recipeId}`
    );

    expect(response.status()).toBe(200);

    const body: RecipeDetailsResponseBody =
      await response.json();

    expect(body.status).toBe(200);

    const savedRecipe = body.data;

    expect(savedRecipe.id).toBe(recipeId);
    expect(savedRecipe.title).toBe(recipe.title);
    expect(savedRecipe.description).toBe(recipe.description);
    expect(savedRecipe.category).toBe(recipe.category);
    expect(savedRecipe.instructions).toBe(recipe.instructions);

    expect(savedRecipe.calories).toBe(
      Number(recipe.calories)
    );

    expect(savedRecipe.time).toBe(recipe.cookingTime);

    expect(savedRecipe.ingredients).toHaveLength(
      recipe.ingredients.length
    );

    for (const ingredient of recipe.ingredients) {
      expect(savedRecipe.ingredients).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: ingredient.name,
            measure: ingredient.amount,
          }),
        ])
      );
    }

    expect(savedRecipe.thumb).toEqual(
      expect.any(String)
    );

    expect(savedRecipe.thumb).toBeTruthy();
  });
});