import { NextResponse, type NextRequest } from 'next/server';
import { GATE_COOKIE, LOGIN_ACTION, LOGIN_PATH, LOGOUT_PATH, cookieIsValid, gateState } from '@/lib/gate';

// Every request sits behind the shared password: pages, the files in public/ (standards file, tokens, brand pack,
// assets), API routes and the image optimiser. The only paths left open are the sign-in page, the route its form
// posts to, the sign-out route, and what the sign-in page itself loads (OPEN_FILES, OPEN_PREFIXES, and the hashed
// build files under /_next/static, which the matcher below leaves out).
const OPEN_PATHS = new Set<string>([LOGIN_PATH, LOGIN_ACTION, LOGOUT_PATH]);
const OPEN_FILES = new Set<string>(['/favicon.svg']);
const OPEN_PREFIXES: string[] = ['/fonts/'];

const isOpen = (pathname: string) =>
  OPEN_PATHS.has(pathname) || OPEN_FILES.has(pathname) || OPEN_PREFIXES.some((p) => pathname.startsWith(p));

let saidOpen = false;

export const proxy = async (req: NextRequest) => {
  const { pathname, search } = req.nextUrl;
  if (isOpen(pathname)) return NextResponse.next();

  const state = gateState();
  if (state === 'open') {
    if (!saidOpen) {
      saidOpen = true;
      console.log('Gate off: GUIDE_PASSWORD is not set, so this local server is open.');
    }
    return NextResponse.next();
  }
  if (state === 'on' && (await cookieIsValid(req.cookies.get(GATE_COOKIE)?.value))) return NextResponse.next();

  // Not signed in, or no password is set in production. A script or an agent asking for a file or an API route gets
  // a plain answer; a visitor asking for a page is sent to the sign-in page and comes back afterwards.
  const isRead = req.method === 'GET' || req.method === 'HEAD';
  const isFile = /\.[^/]+$/.test(pathname) || pathname.startsWith('/_next/');
  if (!isRead || isFile || pathname.startsWith('/api/')) {
    const body = state === 'unset' ? 'This guide is not set up yet.' : 'Password required. Sign in at /login first.';
    return new NextResponse(body, {
      status: state === 'unset' ? 503 : 401,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  const url = req.nextUrl.clone();
  url.pathname = LOGIN_PATH;
  url.search = state === 'on' && pathname !== '/' ? `?next=${encodeURIComponent(pathname + search)}` : '';
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Cache-Control', 'no-store');
  return res;
};

// Runs on everything except the hashed build files the sign-in page needs (its CSS and scripts).
export const config = {
  matcher: ['/((?!_next/static/).*)'],
};
