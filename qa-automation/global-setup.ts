import 'dotenv/config';
import type {
  RowDataPacket,
  ResultSetHeader,
} from 'mysql2';
import { createDbConnection } from './db/db-client';
import {
  TEST_RECIPE_TITLE_PREFIX,
} from './tests/helpers/unique-data';

interface TestRecipeRow extends RowDataPacket {
  id: number;
  title: string;
}

export default async function globalSetup(): Promise<void> {
  const connection = await createDbConnection();

  try {
    const [rows] = await connection.execute<TestRecipeRow[]>(
      `SELECT id, title
       FROM recipes
       WHERE title LIKE ?`,
      [`${TEST_RECIPE_TITLE_PREFIX} %`],
    );

    const prefix = `${TEST_RECIPE_TITLE_PREFIX} `;

    const testRecipes = rows.filter((row) => {
      return (
        row.title.startsWith(prefix) &&
        /^\d+-\d{13}$/.test(
          row.title.slice(prefix.length)
        )
      );
    });

    console.log(
      `Test recipes found: ${testRecipes.length}`
    );

    console.table(testRecipes);

    if (process.env.ALLOW_TEST_CLEANUP !== 'true') {
      console.log('Cleanup disabled. Preview only.');
      return;
    }

    if (testRecipes.length === 0) {
      console.log('Test recipes deleted: 0');
      return;
    }

    const placeholders = testRecipes
      .map(() => '(?, ?)')
      .join(', ');

    const values = testRecipes.flatMap(
      (recipe) => [recipe.id, recipe.title]
    );

    const [result] = await connection.execute<ResultSetHeader>(
      `DELETE FROM recipes
       WHERE (id, title) IN (${placeholders})`,
      values,
    );

    console.log(
      `Test recipes deleted: ${result.affectedRows}`
    );

    console.log('Test data cleanup completed.');
  } finally {
    await connection.end();
    console.log('Database connection closed.');
  }
}
