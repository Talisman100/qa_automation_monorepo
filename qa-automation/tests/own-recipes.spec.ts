import { test, expect } from '../fixtures';

import { ProfilePage } from '../pageObjects/ProfilePage';
import { RecipeDetailsPage } from '../pageObjects/RecipeDetailsPage';

import {
  loginApiUser,
  registerApiUser,
} from './helpers/api-auth';

import { createApiRecipe } from './helpers/api-recipes';
import { generateApiUser } from './helpers/unique-data';
import { cleanupApiUser } from './helpers/api-cleanup';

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

test('UI-017 User can view only own recipes', async ({
  page,
  loginPage,
  header,
  apiRequest,
  registeredUiUser,
  db,
}, testInfo) => {
  const profilePage = new ProfilePage(page);
  const detailsPage = new RecipeDetailsPage(page);

  const otherUser = generateApiUser();

  try {
    const accessToken = await loginApiUser(
      apiRequest,
      {
        email: registeredUiUser.email,
        password: registeredUiUser.password,
      }
    );

    const ownResponse = await createApiRecipe(
      apiRequest,
      {
        Authorization: `Bearer ${accessToken}`,
      },
      testInfo.workerIndex
    );

    const ownRecipe = ownResponse.data;

    await registerApiUser(
      apiRequest,
      otherUser
    );

    const otherAccessToken = await loginApiUser(
      apiRequest,
      {
        email: otherUser.email,
        password: otherUser.password,
      }
    );

    const otherResponse = await createApiRecipe(
      apiRequest,
      {
        Authorization: `Bearer ${otherAccessToken}`,
      },
      testInfo.workerIndex
    );

    const otherRecipe = otherResponse.data;

    expect(ownRecipe.id).not.toBe(otherRecipe.id);
    expect(ownRecipe.title).not.toBe(otherRecipe.title);

    await test.step('Log in with independent user', async () => {
      await loginPage.open();

      await loginPage.login(
        registeredUiUser.email,
        registeredUiUser.password
      );

      await expect(
        header.profileLink
      ).toBeVisible();
    });

    await test.step('Open My Recipes', async () => {
      await header.openProfile();

      await expect(
        profilePage.profileHeading
      ).toBeVisible();

      await profilePage.openOwnRecipes();

      await expect(
        profilePage.myRecipesLink
      ).toHaveAttribute('aria-current', 'page');
    });

    await test.step('Verify only own recipe is displayed', async () => {
      await expect(
        profilePage.recipeTitle(ownRecipe.title)
      ).toBeVisible();

      await expect(
        profilePage.recipeCards
      ).toHaveCount(1);

      await expect(
        profilePage.recipeTitles
      ).toHaveText([ownRecipe.title]);

      await expect(
        profilePage.recipeCount
      ).toHaveText('1 recipes');

      await expect(
        profilePage.recipeCard(otherRecipe.title)
      ).toHaveCount(0);
    });

    await test.step('Verify own recipe card information', async () => {
      await expect(
        profilePage.recipeDescription(
          ownRecipe.title
        )
      ).toHaveText(ownRecipe.description);

      await expect(
        profilePage.recipeTime(
          ownRecipe.title
        )
      ).toHaveText(String(ownRecipe.time));

      await expect(
        profilePage.recipeCalories(
          ownRecipe.title
        )
      ).toHaveText(`~${ownRecipe.calories} cals`);
    });

    await test.step('Open own recipe details', async () => {
      await profilePage.openRecipe(
        ownRecipe.title
      );

      await expect(page).toHaveURL(
        new RegExp(`/recipes/${ownRecipe.id}$`)
      );

      await expect(
        detailsPage.recipeHeading(
          ownRecipe.title
        )
      ).toBeVisible();
    });
  } finally {
    await cleanupApiUser(
      db,
      otherUser.email
    );
  }
});