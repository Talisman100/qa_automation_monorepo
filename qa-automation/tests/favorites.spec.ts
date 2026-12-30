import { test, expect } from '../fixtures';

import { HomePage } from '../pageObjects/HomePage';
import { ProfilePage } from '../pageObjects/ProfilePage';
import { RecipeDetailsPage } from '../pageObjects/RecipeDetailsPage';

import { loginApiUser } from './helpers/api-auth';
import { createApiRecipe } from './helpers/api-recipes';

import type { FavoritesResponseBody, RecipeResponseBody } from '../types/api';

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

test.describe('Favorite recipes', () => {
  test('UI-019 User can save a recipe to favorites', async ({
    page,
    loginPage,
    header,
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

    const headers = {
      Authorization: `Bearer ${accessToken}`,
    };

    const response = await createApiRecipe(
      apiRequest,
      headers,
      testInfo.workerIndex
    );

    const recipe = response.data;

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

    await test.step('Find and open recipe', async () => {
      await homePage.open();
      await homePage.search(recipe.title);

      await expect(
        homePage.recipeTitle(recipe.title)
      ).toBeVisible();

      await homePage.openRecipe(recipe.title);

      await expect(
        detailsPage.recipeHeading(recipe.title)
      ).toBeVisible();

      await expect(
        detailsPage.saveButton
      ).toBeEnabled();
    });

    await test.step('Save recipe to favorites', async () => {
      const responsePromise = page.waitForResponse(
        response =>
          new URL(response.url()).pathname ===
            `/api/recipes/favorites/${recipe.id}` &&
          response.request().method() === 'POST'
      );

      await detailsPage.saveToFavorites();

      const saveResponse = await responsePromise;

      expect(saveResponse.status()).toBe(200);

      await expect(
        detailsPage.removeButton
      ).toBeVisible();

      await expect(
        detailsPage.removeButton
      ).toBeEnabled();
    });

    await test.step('Verify saved recipe through API', async () => {
      const currentAccessToken = await loginApiUser(
        apiRequest,
        {
          email: registeredUiUser.email,
          password: registeredUiUser.password,
        }
      );

      const favoritesResponse = await apiRequest.get(
        '/api/recipes/favorites',
        {
          headers: {
            Authorization: `Bearer ${currentAccessToken}`,
          },
        }
      );

      expect(favoritesResponse.status()).toBe(200);

      const body: FavoritesResponseBody =
        await favoritesResponse.json();

      expect(body.data.map(item => item.id))
        .toContain(recipe.id);

      expect(body.totalItems).toBe(1);
    });
  });

  test('UI-020 User can view saved recipes', async ({
    page,
    loginPage,
    header,
    apiRequest,
    registeredUiUser,
  }, testInfo) => {
    const profilePage = new ProfilePage(page);
    const detailsPage = new RecipeDetailsPage(page);

    const accessToken = await loginApiUser(
      apiRequest,
      {
        email: registeredUiUser.email,
        password: registeredUiUser.password,
      }
    );

    const headers = {
      Authorization: `Bearer ${accessToken}`,
    };

    const response = await createApiRecipe(
      apiRequest,
      headers,
      testInfo.workerIndex
    );

    const recipe = response.data;

    await test.step('Prepare saved recipe through API', async () => {
      const saveResponse = await apiRequest.post(
        `/api/recipes/favorites/${recipe.id}`,
        { headers }
      );

      expect(saveResponse.status()).toBe(200);
    });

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

    await test.step('Open Saved Recipes', async () => {
      await header.openProfile();

      await expect(
        profilePage.profileHeading
      ).toBeVisible();

      await profilePage.openSavedRecipes();

      await expect(
        profilePage.savedRecipesLink
      ).toHaveAttribute('aria-current', 'page');
    });

    await test.step('Verify saved recipe card', async () => {
      await expect(
        profilePage.recipeTitle(recipe.title)
      ).toBeVisible();

      await expect(
        profilePage.recipeCards
      ).toHaveCount(1);

      await expect(
        profilePage.recipeTitles
      ).toHaveText([recipe.title]);

      await expect(
        profilePage.recipeCount
      ).toHaveText('1 recipes');

      await expect(
        profilePage.recipeDescription(recipe.title)
      ).toHaveText(recipe.description);

      await expect(
        profilePage.removeFavoriteButton(recipe.title)
      ).toBeVisible();
    });

    await test.step('Open saved recipe details', async () => {
      await profilePage.openRecipe(recipe.title);

      await expect(page).toHaveURL(
        new RegExp(`/recipes/${recipe.id}$`)
      );

      await expect(
        detailsPage.recipeHeading(recipe.title)
      ).toBeVisible();

      await expect(
        detailsPage.removeButton
      ).toBeVisible();
    });
  });

  test('UI-021 User can remove recipe from favorites', async ({
    page,
    loginPage,
    header,
    apiRequest,
    registeredUiUser,
  }, testInfo) => {
    const profilePage = new ProfilePage(page);

    const accessToken = await loginApiUser(
      apiRequest,
      {
        email: registeredUiUser.email,
        password: registeredUiUser.password,
      }
    );

    const headers = {
      Authorization: `Bearer ${accessToken}`,
    };

    const response = await createApiRecipe(
      apiRequest,
      headers,
      testInfo.workerIndex
    );

    const recipe = response.data;

    await test.step('Prepare saved recipe through API', async () => {
      const saveResponse = await apiRequest.post(
        `/api/recipes/favorites/${recipe.id}`,
        { headers }
      );

      expect(saveResponse.status()).toBe(200);
    });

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

    await test.step('Open Saved Recipes', async () => {
      await header.openProfile();

      await expect(
        profilePage.profileHeading
      ).toBeVisible();

      await profilePage.openSavedRecipes();

      await expect(
        profilePage.recipeTitle(recipe.title)
      ).toBeVisible();

      await expect(
        profilePage.recipeCards
      ).toHaveCount(1);
    });

    await test.step('Remove recipe from favorites', async () => {
      const responsePromise = page.waitForResponse(
        response =>
          new URL(response.url()).pathname ===
            `/api/recipes/favorites/${recipe.id}` &&
          response.request().method() === 'DELETE'
      );

      await profilePage.removeFavorite(recipe.title);

      const removeResponse = await responsePromise;

      expect(removeResponse.ok()).toBe(true);

      await expect(
        profilePage.recipeCard(recipe.title)
      ).toHaveCount(0);

      await expect(
        profilePage.recipeCards
      ).toHaveCount(0);

      await expect(
        profilePage.recipeCount
      ).toHaveCount(0);

      await expect(
        profilePage.savedRecipesLink
      ).toHaveAttribute('aria-current', 'page');
    });

    await test.step('Verify favorites list is empty through API', async () => {
      const currentAccessToken = await loginApiUser(
        apiRequest,
        {
          email: registeredUiUser.email,
          password: registeredUiUser.password,
        }
      );

      const favoritesResponse = await apiRequest.get(
        '/api/recipes/favorites',
        {
          headers: {
            Authorization: `Bearer ${currentAccessToken}`,
          },
        }
      );

      expect(favoritesResponse.status()).toBe(200);

      const body: FavoritesResponseBody =
        await favoritesResponse.json();

      expect(body.data).toHaveLength(0);
      expect(body.totalItems).toBe(0);
    });

    await test.step('Verify original recipe still exists', async () => {
      const recipeResponse = await apiRequest.get(
        `/api/recipes/${recipe.id}`
      );

      expect(recipeResponse.status()).toBe(200);

      const body: RecipeResponseBody = await recipeResponse.json();

      expect(body.data.id).toBe(recipe.id);
      expect(body.data.title).toBe(recipe.title);
    });
  });
});