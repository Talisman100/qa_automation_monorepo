import 'dotenv/config';
import type {
  RowDataPacket,
  ResultSetHeader,
} from 'mysql2';
import { createDbConnection } from './db/db-client';
import { TEST_RECIPE_TITLE_PREFIX } from './tests/helpers/unique-data';

interface TestRecipeRow extends RowDataPacket {
  id: number;
  title: string;
}

export default async function globalSetup(): Promise<void> {
  const connection = await createDbConnection();

  try {
    const titlePattern = `${TEST_RECIPE_TITLE_PREFIX} %`;
    const suffixPattern = '^[0-9]+-[0-9]{13}$';

    const condition = `
      title LIKE ?
      AND BINARY LEFT(title, CHAR_LENGTH(?)) = BINARY ?
      AND SUBSTRING(title, CHAR_LENGTH(?) + 1) REGEXP ?
    `;

    const prefix = `${TEST_RECIPE_TITLE_PREFIX} `;

    const params = [
      titlePattern,
      prefix,
      prefix,
      prefix,
      suffixPattern,
    ];

    // Count test recipes before cleanup
    const [rows] = await connection.execute<TestRecipeRow[]>(
      `SELECT id, title
       FROM recipes
       WHERE ${condition}`,
      params
    );

    console.log(
      `[global-setup] Test recipes found: ${rows.length}`
    );
    for (const recipe of rows) {
      console.log(`[global-setup] Recipe to delete: ${recipe.title}`);
    }
    // Delete test recipes in a single query
    const [result] = await connection.execute<ResultSetHeader>(
      `DELETE FROM recipes
       WHERE ${condition}`,
      params
    );

    console.log(
      `[global-setup] Test recipes deleted: ${result.affectedRows}`
    );

    console.log('[global-setup] Test data cleanup completed.');
  } finally {
    await connection.end();
    console.log('[global-setup] Database connection closed.');
  }
}