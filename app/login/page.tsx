import type { Metadata } from 'next';
import { displayName, platformName } from '@/lib/brand';
import { LOGIN_ACTION, gateState, safeNext } from '@/lib/gate';

export const metadata: Metadata = { title: 'Sign in' };

type Query = Promise<{ next?: string | string[]; error?: string | string[] }>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Reads the request (the query string and whether a password is set), so it renders on every request.
const Login = async ({ searchParams }: { searchParams: Query }) => {
  const query = await searchParams;
  const next = safeNext(first(query.next));
  const error = Boolean(first(query.error));
  const state = gateState();
  return (
    <main className="gate">
      <div className="gate-card">
        <p className="label">{platformName}</p>
        {state === 'on' ? (
          <>
            <h1>
              The {displayName} brand guide. <span className="muted">Enter the password you were given.</span>
            </h1>
            <form method="post" action={LOGIN_ACTION}>
              <input type="hidden" name="next" value={next} />
              <label className="label" htmlFor="guide-password">Password</label>
              <input id="guide-password" name="password" type="password" autoComplete="current-password" required autoFocus />
              {error ? <p className="err" role="alert">That password did not match. Try again.</p> : null}
              <div><button className="btn solid" type="submit">Enter</button></div>
            </form>
          </>
        ) : (
          <h1>{state === 'unset' ? 'This guide is not set up yet.' : 'No password is set, so this guide is open.'}</h1>
        )}
      </div>
    </main>
  );
};

export default Login;
