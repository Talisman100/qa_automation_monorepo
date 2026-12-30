import { test, expect } from '../../fixtures';

import {
  createApiRecipe,
} from '../helpers/api-recipes';

import type {
  ApiSuccessResponseBody,
  ApiErrorResponseBody,
  FavoritesResponseBody,
  RecipeResponseBody,
} from '../../types/api';

test.describe('Favorites API - Add favorite', () => {

  test('API-FAV-001: Add recipe to favorites', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const response = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(200);

    const body: ApiSuccessResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'Recipe successfully added to favorites'
    );

    const favoritesResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(favoritesResponse.status()).toBe(200);

    const favorites: FavoritesResponseBody =
      await favoritesResponse.json();

    expect(favorites.status).toBe(200);
    expect(favorites.totalItems).toBe(1);
    expect(favorites.data).toHaveLength(1);

    expect(favorites.data[0].id).toBe(recipeId);
    expect(favorites.data[0]).toEqual(created.data);
  });

  test('API-FAV-002: Reject duplicate favorite', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const firstResponse = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(firstResponse.status()).toBe(200);

    const duplicateResponse = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(duplicateResponse.status()).toBe(400);

    const body: ApiErrorResponseBody =
      await duplicateResponse.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.message).toBe(
      'Recipe is already in favorites'
    );

    const favoritesResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(favoritesResponse.status()).toBe(200);

    const favorites: FavoritesResponseBody =
      await favoritesResponse.json();

    expect(favorites.totalItems).toBe(1);
    expect(favorites.data).toHaveLength(1);
    expect(favorites.data[0].id).toBe(recipeId);
  });

  test('API-FAV-003: Reject adding favorite without authorization', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const response = await request.post(
      `/api/recipes/favorites/${recipeId}`
    );

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );

    const favoritesResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(favoritesResponse.status()).toBe(200);

    const favorites: FavoritesResponseBody =
      await favoritesResponse.json();

    expect(favorites.totalItems).toBe(0);
    expect(favorites.data).toEqual([]);
  });

});

test.describe('Favorites API - Get favorites', () => {

  test('API-FAV-004: Get favorite recipes', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const addResponse = await request.post(
      `/api/recipes/favorites/${created.data.id}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(addResponse.status()).toBe(200);

    const response = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(200);

    const body: FavoritesResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'Successfully found favorite recipes!'
    );

    expect(body.totalItems).toBe(1);
    expect(body.totalPages).toBe(1);
    expect(body.page).toBe(1);
    expect(body.perPage).toBe(12);
    expect(body.hasNextPage).toBe(false);
    expect(body.hasPreviousPage).toBe(false);

    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toEqual(created.data);
  });

  test('API-FAV-005: Get empty favorites list', async ({
    request,
    authenticatedApi,
  }) => {
    const response = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(200);

    const body: FavoritesResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'No favorite recipes found.'
    );

    expect(body.data).toEqual([]);
    expect(body.totalItems).toBe(0);
    expect(body.page).toBe(1);
    expect(body.perPage).toBe(12);
    expect(body.hasNextPage).toBe(false);
    expect(body.hasPreviousPage).toBe(false);
  });

  test('API-FAV-006: Paginate favorite recipes', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const first = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const second = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    for (const recipe of [first.data, second.data]) {
      const addResponse = await request.post(
        `/api/recipes/favorites/${recipe.id}`,
        {
          headers: authenticatedApi.headers,
        }
      );

      expect(addResponse.status()).toBe(200);
    }

    const firstResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
        params: {
          page: 1,
          perPage: 1,
        },
      }
    );

    const secondResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
        params: {
          page: 2,
          perPage: 1,
        },
      }
    );

    expect(firstResponse.status()).toBe(200);
    expect(secondResponse.status()).toBe(200);

    const pageOne: FavoritesResponseBody =
      await firstResponse.json();

    const pageTwo: FavoritesResponseBody =
      await secondResponse.json();

    expect(pageOne.page).toBe(1);
    expect(pageTwo.page).toBe(2);

    for (const result of [pageOne, pageTwo]) {
      expect(result.status).toBe(200);
      expect(result.perPage).toBe(1);
      expect(result.totalItems).toBe(2);
      expect(result.totalPages).toBe(2);
      expect(result.data).toHaveLength(1);
    }

    expect(pageOne.hasNextPage).toBe(true);
    expect(pageOne.hasPreviousPage).toBe(false);

    expect(pageTwo.hasNextPage).toBe(false);
    expect(pageTwo.hasPreviousPage).toBe(true);

    const receivedIds = [
      pageOne.data[0].id,
      pageTwo.data[0].id,
    ];

    expect(new Set(receivedIds).size).toBe(2);

    expect(receivedIds.sort((a, b) => a - b)).toEqual(
      [first.data.id, second.data.id].sort((a, b) => a - b)
    );
  });

  test('API-FAV-007: Reject favorites request without authorization', async ({
    request,
  }) => {
    const response = await request.get(
      '/api/recipes/favorites'
    );

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );
  });

});

test.describe('Favorites API - Delete favorite', () => {

  test('API-FAV-008: Remove recipe from favorites', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const addResponse = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(addResponse.status()).toBe(200);

    const response = await request.delete(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const favoritesResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(favoritesResponse.status()).toBe(200);

    const favorites: FavoritesResponseBody =
      await favoritesResponse.json();

    expect(favorites.status).toBe(200);
    expect(favorites.totalItems).toBe(0);
    expect(favorites.data).toEqual([]);

    const recipeResponse = await request.get(
      `/api/recipes/${recipeId}`
    );

    expect(recipeResponse.status()).toBe(200);

    const recipeBody: RecipeResponseBody =
      await recipeResponse.json();

    expect(recipeBody.data).toEqual(created.data);
  });

  test('API-FAV-009: Reject removing favorite without authorization', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const addResponse = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(addResponse.status()).toBe(200);

    const response = await request.delete(
      `/api/recipes/favorites/${recipeId}`
    );

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );

    const favoritesResponse = await request.get(
      '/api/recipes/favorites',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(favoritesResponse.status()).toBe(200);

    const favorites: FavoritesResponseBody =
      await favoritesResponse.json();

    expect(favorites.totalItems).toBe(1);
    expect(favorites.data).toHaveLength(1);
    expect(favorites.data[0].id).toBe(recipeId);
  });

  // Known application defect: QAUTO-10
  // Jira: https://tanja19121983.atlassian.net/browse/QAUTO-10
  // Expected HTTP 404, actual HTTP 204.
  // Re-enable this test after the application defect is fixed.
  test.skip('API-FAV-010: Return 404 when removing missing favorite', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const addResponse = await request.post(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(addResponse.status()).toBe(200);

    const firstDelete = await request.delete(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(firstDelete.status()).toBe(204);

    const response = await request.delete(
      `/api/recipes/favorites/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(404);
  });

});