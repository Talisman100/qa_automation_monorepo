
import { test, expect } from '../fixtures';

import { HomePage } from '../pageObjects/HomePage';
import {
  RecipeDetailsPage,
} from '../pageObjects/RecipeDetailsPage';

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

test('UI-014 Guest can view recipe details', async ({
  page,
  apiRequest,
  registeredUiUser,
}, testInfo) => {
  const homePage = new HomePage(page);
  const detailsPage = new RecipeDetailsPage(page);

  const accessToken = await loginApiUser(
    apiRequest,
    {
      email: registeredUiUser.email,
      password: registeredUiUser.password,
    }
  );

  const response = await createApiRecipe(
    apiRequest,
    {
      Authorization: `Bearer ${accessToken}`,
    },
    testInfo.workerIndex
  );

  const recipe = response.data;

  await test.step('Find the created recipe in the catalog', async () => {
    await homePage.open();

    await expect(
      homePage.recipeCards.first()
    ).toBeVisible();

    await homePage.search(recipe.title);

    await expect(
      homePage.recipeTitle(recipe.title)
    ).toBeVisible();
  });

  await test.step('Open recipe details', async () => {
    await homePage.openRecipe(recipe.title);

    await expect(page).toHaveURL(
      new RegExp(`/recipes/${recipe.id}$`)
    );

    await expect(
      detailsPage.recipeHeading(recipe.title)
    ).toBeVisible();
  });

  await test.step('Verify general recipe information', async () => {
    await expect(
      detailsPage.generalInformationHeading
    ).toBeVisible();

    await expect(
      detailsPage.category(recipe.category)
    ).toBeVisible();

    await expect(
      detailsPage.cookingTime(recipe.time)
    ).toBeVisible();

    await expect(
      detailsPage.calories(recipe.calories)
    ).toBeVisible();
  });

  await test.step('Verify recipe description', async () => {
    await expect(
      detailsPage.aboutHeading
    ).toBeVisible();

    await expect(
      detailsPage.description(recipe.description)
    ).toBeVisible();
  });

  await test.step('Verify recipe ingredients', async () => {
    await expect(
      detailsPage.ingredientsHeading
    ).toBeVisible();

    expect(recipe.ingredients.length).toBeGreaterThan(0);

    for (const ingredient of recipe.ingredients) {
      await expect(
        detailsPage.ingredient(
          ingredient.name,
          ingredient.measure
        )
      ).toBeVisible();
    }
  });

  await test.step('Verify preparation instructions', async () => {
    await expect(
      detailsPage.preparationHeading
    ).toBeVisible();

    const steps = recipe.instructions
      .split(/\r?\n/)
      .map(step => step.trim())
      .filter(Boolean);

    expect(steps.length).toBeGreaterThan(0);

    for (const step of steps) {
      await expect(
        detailsPage.preparationStep(step)
      ).toBeVisible();
    }
  });

  await test.step('Verify recipe image state and Save button', async () => {
    if (recipe.thumb) {
      await expect(
        detailsPage.recipeImage(recipe.title)
      ).toBeVisible();
    } else {
      await expect(
        detailsPage.noPhotoMessage
      ).toBeVisible();
    }

    await expect(
      detailsPage.saveButton
    ).toBeVisible();

    await expect(
      detailsPage.saveButton
    ).toBeEnabled();
  });
});