import { test, expect } from '../fixtures';

import { AddRecipePage } from '../pageObjects/AddRecipePage';
import { RecipeDetailsPage } from '../pageObjects/RecipeDetailsPage';

import { generateRecipe } from './helpers/recipeData';
import { loginApiUser } from './helpers/api-auth';

import type {
  RecipeResponseBody,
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

test.describe('Add Recipe', () => {
  test.beforeEach(async ({
    loginPage,
    header,
    registeredUiUser,
  }) => {
    await loginPage.open();

    await loginPage.login(
      registeredUiUser.email,
      registeredUiUser.password
    );

    await expect(header.profileLink).toBeVisible();
  });

  test('UI-015 User can create a new recipe', async ({
    page,
    apiRequest,
  }, testInfo) => {
    const addRecipePage = new AddRecipePage(page);
    const detailsPage = new RecipeDetailsPage(page);

    const recipe = generateRecipe(
      testInfo.workerIndex
    );

    await test.step('Open Add Recipe page', async () => {
      await addRecipePage.open();

      await expect(
        addRecipePage.generalInformationHeading
      ).toBeVisible();
    });

    await test.step('Fill recipe form', async () => {
      await addRecipePage.fillRecipeForm(recipe);

      await expect(
        addRecipePage.photoPreview
      ).toBeVisible();

      for (const ingredient of recipe.ingredients) {
        await expect(
          addRecipePage.ingredientRow(
            ingredient.name,
            ingredient.amount
          )
        ).toBeVisible();
      }
    });

    await test.step('Publish recipe through UI', async () => {
      await addRecipePage.publishRecipe();

      await expect(page).toHaveURL(
        /\/recipes\/\d+$/,
        { timeout: 15000 }
      );
    });

    await test.step('Verify created recipe details', async () => {
      await expect(
        detailsPage.recipeHeading(recipe.title)
      ).toBeVisible();

      await expect(
        detailsPage.category(recipe.category)
      ).toBeVisible();

      await expect(
        detailsPage.description(recipe.description)
      ).toBeVisible();

      await expect(
        detailsPage.cookingTime(recipe.cookingTime)
      ).toBeVisible();

      await expect(
        detailsPage.calories(Number(recipe.calories))
      ).toBeVisible();

      for (const ingredient of recipe.ingredients) {
        await expect(
          detailsPage.ingredient(
            ingredient.name,
            ingredient.amount
          )
        ).toBeVisible();
      }

      await expect(
        detailsPage.preparationStep(recipe.instructions)
      ).toBeVisible();

      await expect(
        detailsPage.recipeImage(recipe.title)
      ).toBeVisible();
    });

    await test.step('Verify saved recipe through API', async () => {
      const recipeId = Number(
        new URL(page.url()).pathname.split('/').pop()
      );

      expect(recipeId).toBeGreaterThan(0);

      const response = await apiRequest.get(
        `/api/recipes/${recipeId}`
      );

      expect(response.status()).toBe(200);

      const body: RecipeResponseBody =
        await response.json();

      expect(body.status).toBe(200);

      const savedRecipe = body.data;

      expect(savedRecipe.id).toBe(recipeId);
      expect(savedRecipe.title).toBe(recipe.title);

      expect(savedRecipe.description).toBe(
        recipe.description
      );

      expect(savedRecipe.category).toBe(
        recipe.category
      );

      expect(savedRecipe.instructions).toBe(
        recipe.instructions
      );

      expect(savedRecipe.calories).toBe(
        Number(recipe.calories)
      );

      expect(savedRecipe.time).toBe(
        recipe.cookingTime
      );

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

  test('UI-016 User cannot publish an empty recipe', async ({
    page,
    apiRequest,
    registeredUiUser,
  }) => {
    const addRecipePage = new AddRecipePage(page);

    await test.step('Open empty recipe form', async () => {
      await addRecipePage.open();

      await expect(
        addRecipePage.generalInformationHeading
      ).toBeVisible();

      await expect(
        addRecipePage.titleInput
      ).toHaveValue('');

      await expect(
        addRecipePage.descriptionInput
      ).toHaveValue('');

      await expect(
        addRecipePage.instructionsInput
      ).toHaveValue('');
    });

    const formUrl = page.url();

    await test.step('Attempt to publish empty recipe', async () => {
      await addRecipePage.publishRecipe();
    });

    await test.step('Verify required field validation', async () => {
      await expect(
        addRecipePage.titleError
      ).toHaveText('Required');

      await expect(
        addRecipePage.descriptionError
      ).toHaveText('Required');

      await expect(
        addRecipePage.cookingTimeError
      ).toHaveText('Required');

      await expect(
        addRecipePage.categoryError
      ).toHaveText('Required');

      await expect(
        addRecipePage.ingredientError
      ).toHaveText('Required');

      await expect(
        addRecipePage.ingredientAmountError
      ).toHaveText('Required');

      await expect(
        addRecipePage.instructionsError
      ).toHaveText('Required');
    });

    await test.step('Verify user remains on recipe form', async () => {
      await expect(page).toHaveURL(formUrl);

      await expect(
        addRecipePage.publishButton
      ).toBeEnabled();

      await expect(
        addRecipePage.generalInformationHeading
      ).toBeVisible();
    });

    await test.step('Verify no recipe was created', async () => {
      const accessToken = await loginApiUser(
        apiRequest,
        {
          email: registeredUiUser.email,
          password: registeredUiUser.password,
        }
      );

      const response = await apiRequest.get(
        '/api/recipes/own',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      expect(response.status()).toBe(200);

      const body: RecipesListResponseBody =
        await response.json();

      expect(body.data.data).toHaveLength(0);
      expect(body.data.totalItems).toBe(0);
    });
  });
});