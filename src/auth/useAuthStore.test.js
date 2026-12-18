import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./credentials.js', () => ({
  DEMO_CREDENTIALS: { email: 'lgeliel92@gmail.com', password: 'helloworld' },
  DEMO_LATENCY_MS: 0,
}));

const { checkCredentials, useAuthStore } = await import('./useAuthStore.js');

describe('auth store (front-end demo)', () => {
  beforeEach(() => useAuthStore.setState({ authed: false, user: null }));

  it('starts logged out (the session is never persisted)', () => {
    expect(useAuthStore.getState().authed).toBe(false);
    expect(localStorage.getItem('bm-residence-prefs') ?? '').not.toContain('authed');
  });

  it('accepts only the demo account (e-mail case-insensitive and trimmed, password exact)', () => {
    expect(checkCredentials('lgeliel92@gmail.com', 'helloworld')).toBe(true);
    expect(checkCredentials('  LGELIEL92@Gmail.com ', 'helloworld')).toBe(true);
    expect(checkCredentials('lgeliel92@gmail.com', 'HelloWorld')).toBe(false);
    expect(checkCredentials('lgeliel92@gmail.com', '')).toBe(false);
    expect(checkCredentials('other@gmail.com', 'helloworld')).toBe(false);
  });

  it('login() resolves ok and flips authed; wrong credentials do not', async () => {
    const bad = await useAuthStore.getState().login('lgeliel92@gmail.com', 'nope');
    expect(bad).toEqual({ ok: false, error: 'credentials' });
    expect(useAuthStore.getState().authed).toBe(false);

    const good = await useAuthStore.getState().login('lgeliel92@gmail.com', 'helloworld');
    expect(good).toEqual({ ok: true });
    expect(useAuthStore.getState().authed).toBe(true);
    expect(useAuthStore.getState().user.email).toBe('lgeliel92@gmail.com');
  });

  it('logout() returns to the logged-out state', async () => {
    await useAuthStore.getState().login('lgeliel92@gmail.com', 'helloworld');
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().authed).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
