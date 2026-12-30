import { randomUUID } from 'node:crypto';

export const TEST_RECIPE_TITLE_PREFIX = 'Тестовий рецепт';
export const TEST_API_USER_PREFIX = 'qa-api';

export function uniqueRecipeTitle(workerIndex: number): string {
  return `${TEST_RECIPE_TITLE_PREFIX} ${workerIndex}-${Date.now()}`;
}

export function generateApiUser() {
  const uniqueId = randomUUID();

  return {
    name: `QA API ${uniqueId.slice(0, 8)}`,
    email: `${TEST_API_USER_PREFIX}-${uniqueId}@example.com`,
    password: 'TestPassword123!',
  };
}