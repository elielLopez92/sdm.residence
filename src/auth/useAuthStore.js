import { create } from 'zustand';
import { DEMO_CREDENTIALS, DEMO_LATENCY_MS } from './credentials.js';

/** Pure check (exported for tests): e-mail is case-insensitive and trimmed, password is exact. */
export function checkCredentials(email, password) {
  return (
    String(email).trim().toLowerCase() === DEMO_CREDENTIALS.email.toLowerCase() &&
    password === DEMO_CREDENTIALS.password
  );
}

/**
 * Session state. Deliberately NOT persisted: every start of the demo begins at the login view
 * (the front view of the residence). With OAuth, hydrate `authed` / `user` from the session here.
 */
export const useAuthStore = create((set) => ({
  authed: false,
  user: null,

  /** Resolves `{ ok: true }` or `{ ok: false, error: 'credentials' }`. */
  login: async (email, password) => {
    await new Promise((resolve) => setTimeout(resolve, DEMO_LATENCY_MS));
    if (!checkCredentials(email, password)) return { ok: false, error: 'credentials' };
    set({ authed: true, user: { email: DEMO_CREDENTIALS.email } });
    return { ok: true };
  },

  logout: () => set({ authed: false, user: null }),
}));
