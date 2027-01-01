'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

const LINKS = [
  ['/companies', 'Companies'],
  ['/reviews', 'Reviews'],
  ['/records', 'Violations'],
  ['/fame', 'Wall of Fame'],
  ['/shame', 'Wall of Shame'],
] as const;

export function SiteHeader() {
  const path = usePathname() ?? '/';
  const [account, setAccount] = useState<{ moderator: boolean } | null>(null);

  useEffect(() => {
    const { data } = supabaseBrowser().auth.onAuthStateChange((_event, session) => {
      const role = session?.user.app_metadata?.role;
      setAccount(session ? { moderator: role === 'admin' || role === 'moderator' } : null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await supabaseBrowser().auth.signOut();
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- drops pages remembered while signed in
    window.location.assign('/');
  };

  const switchTheme = () => {
    const dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* Storage is off, so the choice lasts for this page only */ }
  };

  const item = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={path.startsWith(href) ? 'page' : undefined}
      className="inline-flex min-h-[44px] items-center underline-offset-8 hover:underline aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:decoration-purple-500 aria-[current=page]:decoration-[3px]"
    >
      {label}
    </Link>
  );

  return (
    <header className="glass z-20 rounded-none border-x-0 border-t-0 shadow-md lg:sticky lg:top-0">
      <div className="shell flex flex-wrap items-center gap-x-6 py-2">
        <Link href="/" className="mr-auto inline-flex min-h-[44px] items-center gap-3 text-lg font-bold">
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-sm text-white">R</span>
          Rate My Employer
        </Link>
        <nav aria-label="Main" className="order-last flex w-full flex-wrap gap-x-5 lg:order-none lg:w-auto">
          {LINKS.map(([href, label]) => item(href, label))}
          {account?.moderator && item('/admin', 'Moderate')}
          {account ? (
            <>
              {item('/account', 'My reviews')}
              <button type="button" onClick={signOut} className="min-h-[44px] underline-offset-8 hover:underline">Sign out</button>
            </>
          ) : item('/auth/login', 'Sign in')}
        </nav>
        <button type="button" onClick={switchTheme} aria-label="Switch between light and dark" className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-surface/70">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
          </svg>
        </button>
      </div>
    </header>
  );
}
