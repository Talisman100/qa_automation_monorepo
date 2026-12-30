import { test, expect } from '../../fixtures';
import { registerApiUser } from '../helpers/api-auth';

import type {
  RegisterResponseBody,
  LoginResponseBody,
  ApiErrorResponseBody,
} from '../../types/api';

test.describe('Auth API - Registration', () => {

  test('API-AUTH-001: Register user with valid data', async ({
    request,
    apiUser,
  }) => {
    const response = await request.post('/api/auth/register', {
      data: apiUser,
    });

    expect(response.status()).toBe(201);

    const body: RegisterResponseBody = await response.json();

    expect(body.status).toBe(201);
    expect(body.message).toBe('Successfully registered a user!');
    expect(body.data.id).toEqual(expect.any(Number));
    expect(body.data.name).toBe(apiUser.name);
    expect(body.data.email).toBe(apiUser.email);
    expect(body.data).not.toHaveProperty('password');
  });

  test('API-AUTH-002: Reject registration with existing email', async ({
    request,
    apiUser,
  }) => {
    await registerApiUser(request, apiUser);

    const response = await request.post('/api/auth/register', {
      data: apiUser,
    });

    expect(response.status()).toBe(409);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(409);
    expect(body.message).toBe('ConflictError');
    expect(body.data?.message).toBe('Email in use');
  });

  test('API-AUTH-003: Reject registration with empty name', async ({
    request,
    apiUser,
  }) => {
    const response = await request.post('/api/auth/register', {
      data: {
        ...apiUser,
        name: '',
      },
    });

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['name'],
          type: 'string.empty',
        }),
      ])
    );
  });

});

test.describe('Auth API - Login', () => {

  test('API-AUTH-004: Login with valid credentials', async ({
    request,
    apiUser,
  }) => {
    await registerApiUser(request, apiUser);

    const response = await request.post('/api/auth/login', {
      data: {
        email: apiUser.email,
        password: apiUser.password,
      },
    });

    expect(response.status()).toBe(200);

    const body: LoginResponseBody = await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toBe('Successfully logged in an user!');
    expect(body.data.accessToken).toEqual(expect.any(String));
    expect(body.data.accessToken.length).toBeGreaterThan(0);

    const cookies = response.headersArray()
      .filter(header => header.name.toLowerCase() === 'set-cookie')
      .map(header => header.value);

    expect(cookies).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^refreshToken=.*HttpOnly/i),
        expect.stringMatching(/^sessionId=.*HttpOnly/i),
      ])
    );

    const currentUser = await request.get('/api/users/current', {
      headers: {
        Authorization: `Bearer ${body.data.accessToken}`,
      },
    });

    expect(currentUser.status()).toBe(200);

    const currentUserBody = await currentUser.json();

    expect(currentUserBody.data.email).toBe(apiUser.email);
  });

  test('API-AUTH-005: Reject login with incorrect password', async ({
    request,
    apiUser,
  }) => {
    await registerApiUser(request, apiUser);

    const response = await request.post('/api/auth/login', {
      data: {
        email: apiUser.email,
        password: 'WrongPassword123!',
      },
    });

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');
    expect(body.data).not.toHaveProperty('accessToken');
  });

  test('API-AUTH-006: Reject login without password', async ({
    request,
    apiUser,
  }) => {
    const response = await request.post('/api/auth/login', {
      data: {
        email: apiUser.email,
      },
    });

    expect(response.status()).toBe(400);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(400);
    expect(body.message).toBe('BadRequestError');

    expect(body.data?.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['password'],
          type: 'any.required',
        }),
      ])
    );
  });

  test('API-AUTH-007: Reject login with unregistered email', async ({
    request,
    apiUser,
  }) => {
    const response = await request.post('/api/auth/login', {
      data: {
        email: apiUser.email,
        password: apiUser.password,
      },
    });

    expect(response.status()).toBe(404);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(404);
    expect(body.message).toBe('NotFoundError');
  });

});

test.describe('Auth API - Logout', () => {

  test('API-AUTH-008: Logout authenticated user', async ({
    request,
    authenticatedApi,
  }) => {
    const response = await request.post('/api/auth/logout', {
      headers: authenticatedApi.headers,
    });

    expect(response.status()).toBe(204);
    expect(await response.text()).toBe('');

    const currentUser = await request.get('/api/users/current', {
      headers: authenticatedApi.headers,
    });

    expect(currentUser.status()).toBe(401);

    const body: ApiErrorResponseBody = await currentUser.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');
  });

  // Known application defect: QAUTO-11
  // Jira: https://tanja19121983.atlassian.net/browse/QAUTO-11
  // Expected HTTP 401, actual HTTP 204.
  // Re-enable this test after the application defect is fixed.
  test.skip('API-AUTH-009: Reject logout without authorization', async ({
    request,
  }) => {
    const response = await request.post('/api/auth/logout');

    expect(response.status()).toBe(401);
  });

  // Known application defect: QAUTO-9
  // Jira: https://tanja19121983.atlassian.net/browse/QAUTO-9
  // Expected HTTP 404, actual HTTP 204.
  // Re-enable this test after the application defect is fixed.
  test.skip('API-AUTH-010: Reject logout with nonexistent session', async ({
    request,
    playwright,
    baseURL,
    authenticatedApi,
  }) => {
    const sessionState = await request.storageState();

    const sessionCookies = sessionState.cookies.filter(
      cookie =>
        cookie.name === 'sessionId' ||
        cookie.name === 'refreshToken'
    );

    expect(sessionCookies).toHaveLength(2);

    const firstLogout = await request.post('/api/auth/logout', {
      headers: authenticatedApi.headers,
    });

    expect(firstLogout.status()).toBe(204);

    const isolatedRequest = await playwright.request.newContext({
      baseURL,
      storageState: {
        cookies: sessionCookies,
        origins: [],
      },
    });

    try {
      const response = await isolatedRequest.post('/api/auth/logout', {
        headers: authenticatedApi.headers,
      });

      expect(response.status()).toBe(404);
    } finally {
      await isolatedRequest.dispose();
    }
  });

});