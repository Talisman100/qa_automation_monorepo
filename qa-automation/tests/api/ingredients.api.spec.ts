import { test, expect } from '../../fixtures';

import type {
  IngredientsResponseBody,
} from '../../types/api';

test.describe('Ingredients API', () => {

  test('API-ING-001: Get ingredients without authorization', async ({
    request,
  }) => {
    const response = await request.get('/api/ingredients');

    expect(response.status()).toBe(200);

    const body: IngredientsResponseBody = await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe('Successfully found ingredients');

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    for (const ingredient of body.data) {
      expect(ingredient.id).toEqual(expect.any(String));
      expect(ingredient.id.trim().length).toBeGreaterThan(0);

      expect(ingredient.name).toEqual(expect.any(String));
      expect(ingredient.name.trim().length).toBeGreaterThan(0);

      expect(ingredient.desc).toEqual(expect.any(String));
      expect(ingredient.img).toEqual(expect.any(String));

      expect(ingredient.img).toMatch(/^https?:\/\/\S+$/i);
    }

    const ids = body.data.map(ingredient => ingredient.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

});