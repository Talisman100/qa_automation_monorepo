import type { Connection } from 'mysql2/promise';
import { TEST_API_USER_PREFIX } from './unique-data';

export async function cleanupApiUser(
  db: Connection,
  email: string
): Promise<void> {
  const testEmailPattern = new RegExp(
    `^${TEST_API_USER_PREFIX}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}@example\\.com$`,
    'i'
  );

  if (
    !testEmailPattern.test(email) ||
    email.toLowerCase() === process.env.TEST_EMAIL?.toLowerCase()
  ) {
    throw new Error(
      'Cleanup refused: email is not an allowed API test user'
    );
  }

  await db.execute(
    'DELETE FROM users WHERE email = ?',
    [email]
  );
}