import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

import { generateApiUser } from './unique-data';

import type {
  RegisterRequest,
  LoginRequest,
  RegisterResponseBody,
  LoginResponseBody,
} from '../../types/api';

export async function registerApiUser(
  request: APIRequestContext,
  user: RegisterRequest
): Promise<RegisterResponseBody> {
  const response = await request.post('/api/auth/register', {
    data: user,
  });

  expect(response.status()).toBe(201);

  const body: RegisterResponseBody = await response.json();

  expect(body.status).toBe(201);
  expect(body.data.id).toEqual(expect.any(Number));
  expect(body.data.email).toBe(user.email);
  expect(body.data.name).toBe(user.name);

  return body;
}

export async function loginApiUser(
  request: APIRequestContext,
  credentials: LoginRequest
): Promise<string> {
  const response = await request.post('/api/auth/login', {
    data: credentials,
  });

  expect(response.status()).toBe(200);

  const body: LoginResponseBody = await response.json();

  expect(body.status).toBe(200);
  expect(typeof body.data.accessToken).toBe('string');
  expect(body.data.accessToken.length).toBeGreaterThan(0);

  return body.data.accessToken;
}

export async function createAuthenticatedApiUser(
  request: APIRequestContext
) {
  const user = generateApiUser();

  const registeredUser = await registerApiUser(request, user);

  const accessToken = await loginApiUser(request, {
    email: user.email,
    password: user.password,
  });

  return {
    ...user,
    id: registeredUser.data.id,
    accessToken,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  };
}