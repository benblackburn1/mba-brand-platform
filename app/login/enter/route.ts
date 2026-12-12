import { NextResponse, type NextRequest } from 'next/server';
import { GATE_COOKIE, GATE_MAX_AGE, LOGIN_PATH, cookieOptions, gatePassword, gateToken, passwordMatches, safeNext } from '@/lib/gate';

// The sign-in form posts here. A plain form POST, so it works without JavaScript.
export const POST = async (req: NextRequest) => {
  let attempt = '';
  let next = '/';
  try {
    const form = await req.formData();
    attempt = String(form.get('password') ?? '');
    next = safeNext(String(form.get('next') ?? '/'));
  } catch {
    // Not a form body: treated as a wrong password.
  }
  const ok = await passwordMatches(attempt);

  // Slow every attempt a little so the gate is a poor target for guessing.
  await new Promise((r) => setTimeout(r, 400));

  if (!ok) {
    const url = new URL(LOGIN_PATH, req.url);
    url.searchParams.set('error', '1');
    if (next !== '/') url.searchParams.set('next', next);
    const res = NextResponse.redirect(url, 303);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  }
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.headers.set('Cache-Control', 'no-store');
  res.cookies.set(GATE_COOKIE, await gateToken(gatePassword()), cookieOptions(GATE_MAX_AGE));
  return res;
};
