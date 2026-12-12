import { NextResponse, type NextRequest } from 'next/server';
import { GATE_COOKIE, LOGIN_PATH, cookieOptions } from '@/lib/gate';

// Sign out: clear the cookie and go back to the sign-in page. Open /logout in the browser, or POST to it.
const signOut = (req: NextRequest) => {
  const res = NextResponse.redirect(new URL(LOGIN_PATH, req.url), 303);
  res.headers.set('Cache-Control', 'no-store');
  res.cookies.set(GATE_COOKIE, '', cookieOptions(0));
  return res;
};

export const GET = signOut;
export const POST = signOut;
