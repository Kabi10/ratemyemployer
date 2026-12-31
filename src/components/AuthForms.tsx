'use client';

import { useState, type FormEvent } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

type Mode = 'signin' | 'signup' | 'forgot';
const TITLES: Record<Mode, string> = { signin: 'Sign in', signup: 'Create an account', forgot: 'Reset your password' };

export function SignInForm({ next, initialMode, notice }: { next: string; initialMode: Mode; notice?: string }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [message, setMessage] = useState(notice ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (to: Mode) => { setMode(to); setError(''); setMessage(''); };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const password = String(form.get('password') ?? '');
    const { auth } = supabaseBrowser();
    const back = (path: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(path)}`;
    setError('');
    setMessage('');
    setBusy(true);

    if (mode === 'forgot') {
      const { error: failed } = await auth.resetPasswordForEmail(email, { redirectTo: back('/auth/password') });
      setBusy(false);
      if (failed) setError(failed.message);
      else setMessage('If that address has an account, a reset link is on its way.');
      return;
    }
    const { data, error: failed } = mode === 'signup'
      ? await auth.signUp({ email, password, options: { emailRedirectTo: back(next) } })
      : await auth.signInWithPassword({ email, password });
    if (failed) {
      setBusy(false);
      setError(failed.message === 'Invalid login credentials' ? 'That email and password do not match.' : failed.message);
    } else if (data.session) {
      // A full load, because the router remembers the redirect it got while signed out
      window.location.assign(next);
    } else {
      setBusy(false);
      setMessage('Check your email and open the link to finish creating your account.');
    }
  };

  return (
    <div className="max-w-md">
      <h1 className="mb-6">{TITLES[mode]}</h1>
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="field" />
        </div>
        {mode !== 'forgot' && (
          <div>
            <label htmlFor="password" className="label">Password</label>
            <input id="password" name="password" type="password" required minLength={mode === 'signup' ? 8 : undefined}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} className="field" />
            {mode === 'signup' && <p className="hint mt-1">At least 8 characters</p>}
          </div>
        )}
        {error && <p role="alert" className="font-semibold text-alert">{error}</p>}
        {message && <p role="status" className="font-semibold">{message}</p>}
        <button type="submit" disabled={busy} className="btn w-full">{mode === 'forgot' ? 'Email me a link' : TITLES[mode]}</button>
      </form>
      <p className="mt-6 flex flex-wrap gap-x-6">
        {mode !== 'signin' && <button type="button" className="link min-h-[44px]" onClick={() => change('signin')}>Sign in instead</button>}
        {mode !== 'signup' && <button type="button" className="link min-h-[44px]" onClick={() => change('signup')}>Create an account</button>}
        {mode === 'signin' && <button type="button" className="link min-h-[44px]" onClick={() => change('forgot')}>Forgot your password?</button>}
      </p>
    </div>
  );
}

export function NewPasswordForm() {
  const [error, setError] = useState('');
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get('password'));
    const { error: failed } = await supabaseBrowser().auth.updateUser({ password });
    if (failed) setError(failed.message === 'Auth session missing!' ? 'This link has expired. Ask for a new one on the sign-in page.' : failed.message);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- drops redirects remembered while signed out
    else window.location.assign('/account');
  };
  return (
    <form onSubmit={submit} className="max-w-md space-y-5">
      <div>
        <label htmlFor="password" className="label">New password</label>
        <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="field" />
        <p className="hint mt-1">At least 8 characters</p>
      </div>
      {error && <p role="alert" className="font-semibold text-alert">{error}</p>}
      <button type="submit" className="btn">Save password</button>
    </form>
  );
}
