import { test, expect } from '../../fixtures';

import type {
  CategoriesResponseBody,
} from '../../types/api';

test.describe('Categories API', () => {

  test('API-CAT-001: Get categories without authorization', async ({
    request,
  }) => {
    const response = await request.get('/api/categories');

    expect(response.status()).toBe(200);

    const body: CategoriesResponseBody = await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe('Successfully found categories');

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    for (const category of body.data) {
      expect(category.id).toEqual(expect.any(Number));
      expect(Number.isInteger(category.id)).toBe(true);
      expect(category.id).toBeGreaterThan(0);

      expect(category.name).toEqual(expect.any(String));
      expect(category.name.trim().length).toBeGreaterThan(0);
    }

    const ids = body.data.map(category => category.id);
    const names = body.data.map(category => category.name);

    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

});