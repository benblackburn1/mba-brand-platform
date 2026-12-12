// Shared-password gate. One password per instance, read from GUIDE_PASSWORD on the server and nowhere else.
// The cookie never holds the password: it holds an HMAC-SHA256 of a fixed message, keyed with a hash of the
// password. A new password means a new key, so every older cookie stops matching on the next request.
// Web Crypto only, so the same code runs in proxy.ts and in the route handlers.
export const GATE_COOKIE = 'guide_access';
export const GATE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days, in seconds
export const LOGIN_PATH = '/login';
export const LOGIN_ACTION = '/login/enter';
export const LOGOUT_PATH = '/logout';

const KEY_CONTEXT = 'guide-gate:key:v1';
const MESSAGE = 'guide-gate:access:v1';
const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

// 'on': a password is set. 'open': none is set and this is local development. 'unset': none is set in production,
// where the gate fails closed.
export type GateState = 'on' | 'open' | 'unset';
export const gatePassword = (): string => process.env.GUIDE_PASSWORD ?? '';
export const gateState = (): GateState => {
  if (gatePassword()) return 'on';
  return process.env.NODE_ENV === 'production' ? 'unset' : 'open';
};

export const gateToken = async (password: string): Promise<string> => {
  const keyBytes = await crypto.subtle.digest('SHA-256', enc.encode(`${KEY_CONTEXT}:${password}`));
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(MESSAGE)));
};

// Constant-time compare. Both sides are fixed-length hex digests, so the length check gives nothing away.
export const safeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

// True when the attempt is the configured password. Compares digests, never the strings themselves.
export const passwordMatches = async (attempt: string): Promise<boolean> => {
  const password = gatePassword();
  if (!password || !attempt) return false;
  return safeEqual(await gateToken(attempt), await gateToken(password));
};

// True when the cookie value is the token for the configured password.
export const cookieIsValid = async (value: string | undefined): Promise<boolean> => {
  const password = gatePassword();
  if (!password || !value) return false;
  return safeEqual(value, await gateToken(password));
};

export const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge,
});

// Where to send a visitor after sign-in. Only a path on this site is accepted: it must start with one slash, hold
// no backslash or control character, and still resolve to this host. Anything else falls back to the home page.
const PLACEHOLDER_HOST = 'gate.invalid';
export const safeNext = (next: string | null | undefined): string => {
  if (!next || next.length > 2048) return '/';
  if (!next.startsWith('/') || next.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(next)) return '/';
  let url: URL;
  try {
    url = new URL(next, `http://${PLACEHOLDER_HOST}`);
  } catch {
    return '/';
  }
  if (url.host !== PLACEHOLDER_HOST || url.pathname.startsWith('//')) return '/';
  const path = url.pathname;
  if (path === LOGIN_PATH || path.startsWith(`${LOGIN_PATH}/`) || path === LOGOUT_PATH) return '/';
  return `${path}${url.search}${url.hash}`;
};
