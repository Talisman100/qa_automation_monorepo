import { generateApiUser } from '../helpers/unique-data';

import {
  registerApiUser,
  loginApiUser,
} from '../helpers/api-auth';

import { cleanupApiUser } from '../helpers/api-cleanup';

import { test, expect } from '../../fixtures';

import {
  buildRecipeMultipart,
  createApiRecipe,
  deleteApiRecipe,
} from '../helpers/api-recipes';

import type {
  RecipeResponseBody,
  ApiErrorResponseBody,
  RecipesListResponseBody,
  ApiSuccessResponseBody,
} from '../../types/api';

test.describe('Recipes API - Create recipe', () => {

  test('API-REC-001: Create recipe with valid data', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const multipart = await buildRecipeMultipart(
      request,
      testInfo.workerIndex,
      true
    );

    const response = await request.post('/api/recipes', {
      headers: authenticatedApi.headers,
      multipart,
    });

    expect(response.status()).toBe(201);

    const body: RecipeResponseBody = await response.json();

    expect(body.status).toBe(201);
    expect(body.message).toBe(
      'Successfully created a recipe!'
    );

    const recipe = body.data;

    expect(recipe.id).toEqual(expect.any(Number));
    expect(recipe.id).toBeGreaterThan(0);

    try {
      expect(recipe.title).toBe(multipart.title);
      expect(recipe.description).toBe(multipart.description);
      expect(recipe.category).toBe(multipart.category);
      expect(recipe.instructions).toBe(multipart.instructions);
      expect(recipe.time).toBe(multipart.time);
      expect(recipe.calories).toBe(Number(multipart.calories));

      expect(recipe.owner_id).toBe(authenticatedApi.id);

      expect(recipe.thumb).toEqual(expect.any(String));
      expect(recipe.thumb).toMatch(/^https?:\/\/\S+$/i);

      expect(recipe.ingredients).toHaveLength(1);

      expect(recipe.ingredients[0]).toEqual(
        expect.objectContaining({
          name: 'Egg',
          measure: '100g',
        })
      );

      const expectedIngredients = JSON.parse(
        multipart.ingredients
      );

      expect(recipe.ingredients[0].id).toBe(
        expectedIngredients[0].id
      );

      const getResponse = await request.get(
        `/api/recipes/${recipe.id}`
      );

      expect(getResponse.status()).toBe(200);

      const getBody: RecipeResponseBody =
        await getResponse.json();

      expect(getBody.status).toBe(200);
      expect(getBody.data).toEqual(recipe);

    } finally {
      await deleteApiRecipe(
        request,
        authenticatedApi.headers,
        recipe.id
      );
    }
  });

  test('API-REC-002: Reject recipe without title', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const multipart = await buildRecipeMultipart(
      request,
      testInfo.workerIndex
    );

    const { title, ...invalidMultipart } = multipart;

    const response = await request.post('/api/recipes', {
      headers: authenticatedApi.headers,
      multipart: invalidMultipart,
    });

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['title'],
          type: 'any.required',
        }),
      ])
    );
  });

  test('API-REC-003: Reject recipe without authorization', async ({
    request,
  }, testInfo) => {
    const multipart = await buildRecipeMultipart(
      request,
      testInfo.workerIndex
    );

    const response = await request.post('/api/recipes', {
      multipart,
    });

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );
  });

  test('API-REC-004: Reject recipe with invalid calories', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const multipart = await buildRecipeMultipart(
      request,
      testInfo.workerIndex
    );

    const response = await request.post('/api/recipes', {
      headers: authenticatedApi.headers,
      multipart: {
        ...multipart,
        calories: '10001',
      },
    });

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['calories'],
          type: 'number.max',
        }),
      ])
    );
  });

  test('API-REC-005: Reject recipe without ingredients', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const multipart = await buildRecipeMultipart(
      request,
      testInfo.workerIndex
    );

    const response = await request.post('/api/recipes', {
      headers: authenticatedApi.headers,
      multipart: {
        ...multipart,
        ingredients: JSON.stringify([]),
      },
    });

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['ingredients'],
          type: 'array.min',
        }),
      ])
    );
  });

});
test.describe('Recipes API - Get all recipes', () => {

  test('API-REC-006: Get recipes without authorization', async ({
    request,
  }) => {
    const response = await request.get('/api/recipes');

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'Successfully found recipes!'
    );

    const result = body.data;

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data.length).toBeGreaterThan(0);

    expect(result.page).toBe(1);
    expect(result.perPage).toBe(12);

    expect(result.totalItems).toBeGreaterThan(0);

    expect(result.totalPages).toBe(
      Math.ceil(result.totalItems / result.perPage)
    );

    expect(result.hasNextPage).toBe(
      result.page < result.totalPages
    );

    expect(result.hasPreviousPage).toBe(false);

    expect(result.data.length).toBeLessThanOrEqual(
      result.perPage
    );

    for (const recipe of result.data) {
      expect(recipe.id).toEqual(expect.any(Number));
      expect(recipe.title).toEqual(expect.any(String));
      expect(recipe.category).toEqual(expect.any(String));
      expect(recipe.owner_id).toEqual(expect.any(Number));
      expect(recipe.description).toEqual(expect.any(String));
      expect(recipe.instructions).toEqual(expect.any(String));
      expect(Array.isArray(recipe.ingredients)).toBe(true);
    }

    const ids = result.data.map(recipe => recipe.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  test('API-REC-007: Get recipes with pagination', async ({
    request,
  }) => {
    const response = await request.get('/api/recipes', {
      params: {
        page: 2,
        perPage: 5,
      },
    });

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);

    const result = body.data;

    expect(result.page).toBe(2);
    expect(result.perPage).toBe(5);

    expect(result.totalItems).toBeGreaterThan(5);

    expect(result.data.length).toBe(
      Math.min(5, result.totalItems - 5)
    );

    expect(result.totalPages).toBe(
      Math.ceil(result.totalItems / 5)
    );

    expect(result.hasPreviousPage).toBe(true);

    expect(result.hasNextPage).toBe(
      result.page < result.totalPages
    );
  });

  test('API-REC-008: Filter recipes by ingredient', async ({
    request,
  }) => {
    const ingredientName = 'Egg';

    const response = await request.get('/api/recipes', {
      params: {
        ingredient: ingredientName,
        page: 1,
        perPage: 10,
      },
    });

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.data.totalItems).toBeGreaterThan(0);
    expect(body.data.data.length).toBeGreaterThan(0);
    expect(body.data.data.length).toBeLessThanOrEqual(10);

    for (const recipe of body.data.data) {
      const hasIngredient = recipe.ingredients.some(
        ingredient =>
          ingredient.name
            .toLowerCase()
            .includes(ingredientName.toLowerCase())
      );

      expect(hasIngredient).toBe(true);
    }
  });

  test('API-REC-009: Use default pagination for invalid parameters', async ({
    request,
  }) => {
    const response = await request.get('/api/recipes', {
      params: {
        page: 'invalid',
        perPage: 'invalid',
      },
    });

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.data.page).toBe(1);
    expect(body.data.perPage).toBe(12);

    expect(Array.isArray(body.data.data)).toBe(true);

    expect(body.data.data.length).toBeLessThanOrEqual(12);
  });

});
test.describe('Recipes API - Get own recipes', () => {

  test('API-REC-010: Get own recipes', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const response = await request.get('/api/recipes/own', {
      headers: authenticatedApi.headers,
    });

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'Successfully found own recipes!'
    );

    const result = body.data;

    expect(result.totalItems).toBe(1);
    expect(result.data).toHaveLength(1);
    expect(result.page).toBe(1);
    expect(result.perPage).toBe(12);
    expect(result.totalPages).toBe(1);
    expect(result.hasNextPage).toBe(false);
    expect(result.hasPreviousPage).toBe(false);

    expect(result.data[0].id).toBe(created.data.id);
    expect(result.data[0].title).toBe(created.data.title);
    expect(result.data[0].owner_id).toBe(
      authenticatedApi.id
    );

    expect(result.data[0]).toEqual(created.data);
  });

  test('API-REC-011: Get empty own recipes list', async ({
    request,
    authenticatedApi,
  }) => {
    const response = await request.get('/api/recipes/own', {
      headers: authenticatedApi.headers,
    });

    expect(response.status()).toBe(200);

    const body: RecipesListResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      'Successfully found own recipes!'
    );

    expect(body.data.data).toEqual([]);
    expect(body.data.totalItems).toBe(0);
    expect(body.data.page).toBe(1);
    expect(body.data.perPage).toBe(12);
    expect(body.data.hasNextPage).toBe(false);
    expect(body.data.hasPreviousPage).toBe(false);
  });

  test('API-REC-012: Paginate own recipes', async ({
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

    const firstResponse = await request.get(
      '/api/recipes/own',
      {
        headers: authenticatedApi.headers,
        params: {
          page: 1,
          perPage: 1,
        },
      }
    );

    const secondResponse = await request.get(
      '/api/recipes/own',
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

    const firstBody: RecipesListResponseBody =
      await firstResponse.json();

    const secondBody: RecipesListResponseBody =
      await secondResponse.json();

    expect(firstBody.status).toBe(200);
    expect(secondBody.status).toBe(200);

    const pageOne = firstBody.data;
    const pageTwo = secondBody.data;

    expect(pageOne.page).toBe(1);
    expect(pageTwo.page).toBe(2);

    for (const result of [pageOne, pageTwo]) {
      expect(result.perPage).toBe(1);
      expect(result.totalItems).toBe(2);
      expect(result.totalPages).toBe(2);
      expect(result.data).toHaveLength(1);

      expect(result.data[0].owner_id).toBe(
        authenticatedApi.id
      );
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

  test('API-REC-013: Reject own recipes request without authorization', async ({
    request,
  }) => {
    const response = await request.get('/api/recipes/own');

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

test.describe('Recipes API - Get recipe by ID', () => {

  test('API-REC-014: Get recipe by ID without authorization', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const response = await request.get(
      `/api/recipes/${recipeId}`
    );

    expect(response.status()).toBe(200);

    const body: RecipeResponseBody =
      await response.json();

    expect(body.status).toBe(200);

    expect(body.message).toBe(
      `Successfully found recipe with id ${recipeId}!`
    );

    expect(body.data.id).toBe(recipeId);
    expect(body.data.title).toBe(created.data.title);

    expect(body.data.owner_id).toBe(
      authenticatedApi.id
    );

    expect(body.data.category).toBe(
      created.data.category
    );

    expect(body.data.ingredients).toEqual(
      created.data.ingredients
    );

    expect(body.data).toEqual(created.data);
  });

  test('API-REC-015: Return 404 for deleted recipe', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    await deleteApiRecipe(
      request,
      authenticatedApi.headers,
      recipeId
    );

    const response = await request.get(
      `/api/recipes/${recipeId}`
    );

    expect(response.status()).toBe(404);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(404);
    expect(body.message).toBe('NotFoundError');

    expect(body.data?.message).toBe(
      'Recipe not found'
    );
  });

  test('API-REC-016: Reject invalid recipe ID', async ({
    request,
  }) => {
    const response = await request.get(
      '/api/recipes/invalid-id'
    );

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.message).toBe(
      'Bad request: id must be a positive integer'
    );
  });

});

test.describe('Recipes API - Delete recipe', () => {

  test('API-REC-017: Delete own recipe', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const response = await request.delete(
      `/api/recipes/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(200);

    const body: ApiSuccessResponseBody =
      await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe(
      `Recipe with ID ${recipeId} has been successfully deleted.`
    );

    const getResponse = await request.get(
      `/api/recipes/${recipeId}`
    );

    expect(getResponse.status()).toBe(404);

    const ownResponse = await request.get(
      '/api/recipes/own',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(ownResponse.status()).toBe(200);

    const ownBody: RecipesListResponseBody =
      await ownResponse.json();

    expect(ownBody.data.totalItems).toBe(0);
    expect(ownBody.data.data).toEqual([]);
  });

  test('API-REC-018: Reject deletion without authorization', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const response = await request.delete(
      `/api/recipes/${recipeId}`
    );

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );

    const getResponse = await request.get(
      `/api/recipes/${recipeId}`
    );

    expect(getResponse.status()).toBe(200);

    const getBody: RecipeResponseBody =
      await getResponse.json();

    expect(getBody.data).toEqual(created.data);
  });

  test('API-REC-019: Reject deletion of another user recipe', async ({
    request,
    authenticatedApi,
    playwright,
    baseURL,
    db,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    const secondUser = generateApiUser();

    const secondRequest =
      await playwright.request.newContext({
        baseURL,
      });

    try {
      const registered = await registerApiUser(
        secondRequest,
        secondUser
      );

      expect(registered.data.id).not.toBe(
        authenticatedApi.id
      );

      const accessToken = await loginApiUser(
        secondRequest,
        {
          email: secondUser.email,
          password: secondUser.password,
        }
      );

      const response = await secondRequest.delete(
        `/api/recipes/${recipeId}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      expect(response.status()).toBe(403);

      const body: ApiErrorResponseBody =
        await response.json();

      expect(body.status).toBe(403);
      expect(body.message).toBe('ForbiddenError');

      expect(body.data?.message).toBe(
        'You are not allowed to delete this recipe'
      );

      const getResponse = await request.get(
        `/api/recipes/${recipeId}`
      );

      expect(getResponse.status()).toBe(200);

      const getBody: RecipeResponseBody =
        await getResponse.json();

      expect(getBody.data).toEqual(created.data);

    } finally {
      try {
        await secondRequest.dispose();
      } finally {
        await cleanupApiUser(db, secondUser.email);
      }
    }
  });

  test('API-REC-020: Return 404 when deleting missing recipe', async ({
    request,
    authenticatedApi,
  }, testInfo) => {
    const created = await createApiRecipe(
      request,
      authenticatedApi.headers,
      testInfo.workerIndex
    );

    const recipeId = created.data.id;

    await deleteApiRecipe(
      request,
      authenticatedApi.headers,
      recipeId
    );

    const response = await request.delete(
      `/api/recipes/${recipeId}`,
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(404);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(404);
    expect(body.message).toBe('NotFoundError');

    expect(body.data?.message).toBe(
      'Recipe not found'
    );
  });

  test('API-REC-021: Reject deletion with invalid recipe ID', async ({
    request,
    authenticatedApi,
  }) => {
    const response = await request.delete(
      '/api/recipes/invalid-id',
      {
        headers: authenticatedApi.headers,
      }
    );

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody =
      await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.message).toBe(
      'Bad request: id must be a positive integer'
    );
  });

});