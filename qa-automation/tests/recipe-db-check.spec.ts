import { test, expect } from '../fixtures';
import { generateRecipe } from './helpers/recipeData';
import type { RowDataPacket } from 'mysql2';

interface RecipeRow extends RowDataPacket {
  id: number;
  title: string;
  description: string;
  category: string;
  instructions: string;
  calories: number | string;
  time: number | string;
}

test('Created recipe should be saved correctly in the database', async ({
  addRecipePage,
  authenticatedPage,
  db,
}, testInfo) => {
  const recipe = generateRecipe(testInfo.workerIndex);

  let recipeId: number | undefined;

  try {
    await addRecipePage.uploadPhoto(recipe.photo);

    await addRecipePage.fillGeneralInformation(
      recipe.title,
      recipe.description,
      recipe.cookingTime,
      recipe.calories
    );

    await addRecipePage.selectCategory(recipe.category);

    for (const ingredient of recipe.ingredients) {
      await addRecipePage.addIngredient(
        ingredient.name,
        ingredient.amount
      );
    }

    await addRecipePage.fillInstructions(
      recipe.instructions
    );

    await addRecipePage.publishRecipe();

    await expect(authenticatedPage).toHaveURL(
      /\/recipes\/\d+$/,
      { timeout: 15000 }
    );

    recipeId = Number(
      authenticatedPage.url().split('/').pop()
    );

    await expect(
      authenticatedPage.getByRole('heading', {
        name: recipe.title,
        exact: true,
      })
    ).toBeVisible();

    // Verify recipe in database
    const [rows] = await db.execute<RecipeRow[]>(
      `SELECT
         id,
         title,
         description,
         category,
         instructions,
         calories,
         time
       FROM recipes
       WHERE id = ?`,
      [recipeId]
    );

    expect(rows).toHaveLength(1);

    const savedRecipe = rows[0];

    expect(savedRecipe.id).toBe(recipeId);
    expect(savedRecipe.title).toBe(recipe.title);
    expect(savedRecipe.description).toBe(recipe.description);
    expect(savedRecipe.category).toBe(recipe.category);
    expect(savedRecipe.instructions).toBe(recipe.instructions);

    expect(Number(savedRecipe.calories)).toBe(
      Number(recipe.calories)
    );

    expect(String(savedRecipe.time)).toBe(
      String(recipe.cookingTime)
    );

    console.log('Recipe verified successfully in database');

  } finally {
    // Cleanup test data
    if (recipeId) {
      await db.execute(
        'DELETE FROM recipes WHERE id = ? AND title = ?',
        [recipeId, recipe.title]
      );

      const [remainingRows] = await db.execute<RowDataPacket[]>(
        'SELECT id FROM recipes WHERE id = ?',
        [recipeId]
      );

      expect(remainingRows).toHaveLength(0);

      console.log('Test recipe deleted successfully');
    }
  }
});