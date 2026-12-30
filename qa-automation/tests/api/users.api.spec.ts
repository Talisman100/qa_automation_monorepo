import { test, expect } from '../../fixtures';

import type {
  CurrentUserResponseBody,
  ApiErrorResponseBody,
} from '../../types/api';

test.describe('Users API - Current user', () => {

  test('API-USERS-001: Get current authenticated user', async ({
    request,
    apiUser,
    authenticatedApi,
  }) => {
    const response = await request.get('/api/users/current', {
      headers: authenticatedApi.headers,
    });

    expect(response.status()).toBe(200);

    const body: CurrentUserResponseBody = await response.json();

    expect(body.status).toBe(200);
    expect(body.message).toEqual(expect.any(String));

    expect(body.data.id).toEqual(expect.any(Number));
    expect(body.data.id).toBeGreaterThan(0);

    expect(body.data.name).toBe(apiUser.name);
    expect(body.data.email).toBe(apiUser.email);

    expect(body.data.favorites).toEqual([]);

    expect(body.data.created_at).toEqual(expect.any(String));
    expect(body.data.updated_at).toEqual(expect.any(String));

    expect(
      Number.isNaN(Date.parse(body.data.created_at))
    ).toBe(false);

    expect(
      Number.isNaN(Date.parse(body.data.updated_at))
    ).toBe(false);

    expect(body.data).not.toHaveProperty('password');
  });

  test('API-USERS-002: Reject request without authorization', async ({
    request,
  }) => {
    const response = await request.get('/api/users/current');

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');

    expect(body.data?.message).toBe(
      'Please provide Authorization header'
    );
  });

  test('API-USERS-003: Reject request with invalid token', async ({
    request,
  }) => {
    const response = await request.get('/api/users/current', {
      headers: {
        Authorization: 'Bearer invalid-test-token',
      },
    });

    expect(response.status()).toBe(401);

    const body: ApiErrorResponseBody = await response.json();

    expect(body.status).toBe(401);
    expect(body.message).toBe('UnauthorizedError');
    expect(body.data?.message).toEqual(expect.any(String));
  });

});