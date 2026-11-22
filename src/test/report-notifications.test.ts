import { describe, expect, it } from 'vitest';

// Opt-in live regression tests. Supply a regular student's session through the
// environment; credentials are never saved in the repository or test output.
const url = process.env['LOSTLINK_TEST_URL'];
const key = process.env['LOSTLINK_TEST_KEY'];
const token = process.env['LOSTLINK_TEST_TOKEN'];
const userId = process.env['LOSTLINK_TEST_USER_ID'];
const live = Boolean(url && key && token && userId);

async function request(path: string, method = 'GET', body?: unknown) {
  if (!url || !key || !token) throw new Error('Live test credentials are required.');
  return fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: { apikey: key, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

describe.skipIf(!live)('Persistent report submission notifications', () => {
  for (const kind of ['lost', 'found']) {
    it(`saves exactly one ${kind} notification for the submitting account`, async () => {
      const title = `LostLink regression ${kind} ${crypto.randomUUID()}`;
      const response = await request('rpc/create_report', 'POST', { payload: {
        kind, title, category: 'Bags', color: 'Blue',
        description: 'Temporary notification regression verification report.',
        location: 'Library', event_date: new Date().toISOString().slice(0, 10),
      } });
      expect(response.ok).toBe(true);
      const id: unknown = await response.json();
      expect(typeof id).toBe('string');
      if (typeof id !== 'string') throw new Error('A report ID was not returned.');
      try {
        for (let read = 0; read < 2; read++) {
          const saved = await request(`notifications?report_id=eq.${id}&event_type=eq.report_submitted`);
          expect(saved.ok).toBe(true);
          const rows: Array<{user_id: string; report_id: string; title: string; is_read: boolean}> = await saved.json();
          expect(rows).toHaveLength(1);
          const notification = rows[0];
          if (!notification) throw new Error('Submission notification missing.');
          expect(notification.user_id).toBe(userId);
          expect(notification.report_id).toBe(id);
          expect(notification.is_read).toBe(false);
          expect(notification.title).toContain(`${kind === 'lost' ? 'Lost' : 'Found'} report submitted: ${title}`);
          expect(notification.title).toContain('Bags · Library · Submitted');
          expect(notification.title).toMatch(/Submitted \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/);
        }
      } finally {
        const cleanup = await request('rpc/report_action', 'POST', { rid: id, act: 'withdrawn' });
        expect(cleanup.ok).toBe(true);
      }
      const afterUpdate = await request(`notifications?report_id=eq.${id}&event_type=eq.report_submitted`);
      expect(await afterUpdate.json()).toHaveLength(1);
    });
  }
  it('does not let a regular student assign administrator privileges', async () => {
    const response = await request('user_roles', 'POST', { user_id: userId, role: 'admin' });
    expect(response.ok).toBe(false);
    const role = await request('rpc/is_admin', 'POST', {});
    expect(role.ok).toBe(true);
    expect(await role.json()).toBe(false);
  });
});