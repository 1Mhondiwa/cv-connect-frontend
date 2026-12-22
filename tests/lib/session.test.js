import { beforeEach, describe, expect, it, vi } from 'vitest';
import api, { setSignedOutHandler } from '../../src/lib/api';
import { clearSession, readSession, saveSession } from '../../src/lib/session';
import { countVisit } from '../../src/lib/visits';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('session', () => {
  it('keeps and clears a sign-in', () => {
    saveSession({ token: 't', user: { user_id: 4 } });
    expect(readSession()).toEqual({ user_id: 4 });
    clearSession();
    expect(readSession()).toBeNull();
  });
  it('treats damaged storage as signed out', () => {
    localStorage.setItem('token', 't');
    localStorage.setItem('user', '{broken');
    expect(readSession()).toBeNull();
  });
});

describe('api', () => {
  const answer = (status) => async (config) => {
    throw Object.assign(new Error('refused'), { config, response: { status, data: {} } });
  };
  it.each([
    ['a refused token', 401, '/interview', 1],
    ['a wrong password', 401, '/auth/login', 0],
    ['a forbidden action', 403, '/admin/stats', 0],
  ])('after %s', async (_name, status, path, times) => {
    const signedOut = vi.fn();
    setSignedOutHandler(signedOut);
    localStorage.setItem('token', 't');
    await expect(api.get(path, { adapter: answer(status) })).rejects.toThrow();
    expect(signedOut).toHaveBeenCalledTimes(times);
  });
});

describe('countVisit', () => {
  it('sends the page with one lasting session id, and hides failures', async () => {
    const post = vi.spyOn(api, 'post').mockRejectedValue(new Error('offline'));
    await countVisit('/a');
    await countVisit('/b');
    const [first, second] = post.mock.calls.map(([, body]) => body);
    expect(first).toMatchObject({ page_visited: '/a', device_type: 'desktop' });
    expect(second.session_id).toBe(first.session_id);
  });
});
