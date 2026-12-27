import { test, expect } from '../fixtures';
import { generateRecipe } from './helpers/recipeData';

test('User should successfully create a new recipe', async ({
  addRecipePage,
  authenticatedPage,
}, testInfo) => {
  const recipe = generateRecipe(testInfo.workerIndex);

  await addRecipePage.createRecipe(recipe);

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