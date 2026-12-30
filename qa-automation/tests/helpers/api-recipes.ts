import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { generateRecipe } from './recipeData';

import type {
  IngredientsResponseBody,
  RecipeResponseBody,
} from '../../types/api';

export async function buildRecipeMultipart(
  request: APIRequestContext,
  workerIndex: number,
  includePhoto = false
) {
  const recipe = generateRecipe(workerIndex);

  const ingredientsResponse = await request.get(
    '/api/ingredients'
  );

  expect(ingredientsResponse.status()).toBe(200);

  const ingredientsBody: IngredientsResponseBody =
    await ingredientsResponse.json();

  const ingredients = recipe.ingredients.map(item => {
    const ingredient = ingredientsBody.data.find(
      entry => entry.name === item.name
    );

    if (!ingredient) {
      throw new Error(
        `Ingredient not found: ${item.name}`
      );
    }

    return {
      id: ingredient.id,
      measure: item.amount,
    };
  });

  const multipart = {
    title: recipe.title,
    description: recipe.description,
    time: recipe.cookingTime,
    calories: recipe.calories,
    category: recipe.category,
    instructions: recipe.instructions,
    ingredients: JSON.stringify(ingredients),
  };

  if (includePhoto) {
    return {
      ...multipart,
      thumb: {
        name: recipe.photo,
        mimeType: 'image/png',
        buffer: await readFile(
          path.join(
            __dirname,
            '../../test-data',
            recipe.photo
          )
        ),
      },
    };
  }

  return multipart;
}

export async function createApiRecipe(
  request: APIRequestContext,
  headers: Record<string, string>,
  workerIndex: number,
  includePhoto = false
): Promise<RecipeResponseBody> {
  const multipart = await buildRecipeMultipart(
    request,
    workerIndex,
    includePhoto
  );

  const response = await request.post('/api/recipes', {
    headers,
    multipart,
  });

  expect(response.status()).toBe(201);

  const body: RecipeResponseBody = await response.json();

  expect(body.status).toBe(201);
  expect(body.message).toBe(
    'Successfully created a recipe!'
  );

  expect(body.data.id).toEqual(expect.any(Number));
  expect(body.data.title).toBe(multipart.title);

  return body;
}

export async function deleteApiRecipe(
  request: APIRequestContext,
  headers: Record<string, string>,
  recipeId: number
): Promise<void> {
  const response = await request.delete(
    `/api/recipes/${recipeId}`,
    { headers }
  );

  expect(response.status()).toBe(200);
}