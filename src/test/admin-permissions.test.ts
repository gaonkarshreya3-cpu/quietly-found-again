import { describe, expect, it } from 'vitest';

// Opt-in checks against real sessions supplied only by the verification runner.
const url = process.env['LOSTLINK_TEST_URL'];
const key = process.env['LOSTLINK_TEST_KEY'];
const student = process.env['LOSTLINK_TEST_TOKEN'];
const administrator = process.env['LOSTLINK_ADMIN_TEST_TOKEN'];
const userId = process.env['LOSTLINK_TEST_USER_ID'];
const dataEndpoint = process.env['LOSTLINK_ADMIN_DATA_ENDPOINT'];
const reviewEndpoint = process.env['LOSTLINK_ADMIN_REVIEW_ENDPOINT'];
const reviewPayload = process.env['LOSTLINK_ADMIN_REVIEW_PAYLOAD'];
const live = Boolean(url && key && student && administrator && userId && dataEndpoint && reviewEndpoint && reviewPayload);

async function database(path: string, token: string | undefined, method = 'GET', body?: unknown) {
  if (!url || !key || !token) throw new Error('Verification sessions are required.');
  return fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

async function operation(endpoint: string | undefined, token?: string, body?: string) {
  if (!endpoint) throw new Error('Verification endpoint is required.');
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      Origin: new URL(endpoint).origin,
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ?? JSON.stringify({ t: { t: 10, i: 0, p: { k: [], v: [] }, o: 0 }, f: 127, m: [] }),
  });
}

describe.skipIf(!live)('Live administrator authorization', () => {
  it('recognizes the assigned administrator and rejects student role checks', async () => {
    const admin = await database('rpc/is_admin', administrator, 'POST', {});
    expect(admin.ok).toBe(true);
    expect(await admin.json()).toBe(true);
    const ordinary = await database('rpc/is_admin', student, 'POST', {});
    expect(ordinary.ok).toBe(true);
    expect(await ordinary.json()).toBe(false);
  });

  it('prevents students from creating their own administrator role', async () => {
    const result = await database('user_roles', student, 'POST', { user_id: userId, role: 'admin' });
    expect(result.ok).toBe(false);
  });

  it('prevents students from updating or deleting the administrator role', async () => {
    const before = await database('user_roles?role=eq.admin', administrator);
    const roles: unknown = await before.json();
    expect(Array.isArray(roles)).toBe(true);
    expect(roles).toHaveLength(1);
    for (const method of ['PATCH', 'DELETE']) {
      await database('user_roles?role=eq.admin', student, method, method === 'PATCH' ? { role: 'user' } : undefined);
      const after = await database('user_roles?role=eq.admin', administrator);
      expect(await after.json()).toEqual(roles);
    }
  });

  it('denies direct administrator reads for students and signed-out callers', async () => {
    for (const token of [student, undefined]) {
      const result = await operation(dataEndpoint, token);
      // Start serializes handler errors in a successful HTTP transport response.
      const response = await result.text();
      expect(response).toContain(token ? 'Administrator access required.' : 'Unauthorized: No authorization header provided');
      expect(response).toContain('"error"');
    }
  });

  it('denies direct administrator changes for students and signed-out callers', async () => {
    for (const token of [student, undefined]) {
      const result = await operation(reviewEndpoint, token, reviewPayload);
      const response = await result.text();
      expect(response).toContain(token ? 'Administrator access required.' : 'Unauthorized: No authorization header provided');
      expect(response).toContain('"error"');
    }
  });
});