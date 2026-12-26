import 'dotenv/config';
import type { RowDataPacket } from 'mysql2';
import { createDbConnection } from './db/db-client';
import { TEST_RECIPE_TITLE_PREFIX } from './tests/helpers/unique-data';

export default async function globalSetup(): Promise<void> {
  const connection = await createDbConnection();

  try {
    const [rows] = await connection.execute<RowDataPacket[]>(
      'SELECT id, title FROM recipes WHERE title LIKE ?',
      [`${TEST_RECIPE_TITLE_PREFIX}%`],
    );

    const testRecipes = rows.filter((row) => {
      const prefix = `${TEST_RECIPE_TITLE_PREFIX} `;

      return (
        row.title.startsWith(prefix) &&
        /^\d+-\d{13}$/.test(row.title.slice(prefix.length))
      );
    });

    console.log(`Test recipes found: ${testRecipes.length}`);
    console.table(testRecipes);

    if (process.env.ALLOW_TEST_CLEANUP !== 'true') {
      console.log('Cleanup disabled. Preview only.');
      return;
    }

    for (const recipe of testRecipes) {
      await connection.execute(
        'DELETE FROM recipes WHERE id = ? AND title = ?',
        [recipe.id, recipe.title],
      );
    }

    console.log('Test data cleanup completed.');
  } finally {
    await connection.end();
    console.log('Database connection closed.');
  }
}