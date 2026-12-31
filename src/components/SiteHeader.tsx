'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabaseBrowser } from '@/lib/supabaseBrowser';

const LINKS = [
  ['/companies', 'Companies'],
  ['/reviews', 'Reviews'],
  ['/records', 'Violations'],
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

  const item = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      aria-current={path.startsWith(href) ? 'page' : undefined}
      className="inline-flex min-h-[44px] items-center underline-offset-8 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-hivis aria-[current=page]:decoration-[3px]"
    >
      {label}
    </Link>
  );

  return (
    <header className="bg-ink text-white">
      <div className="shell flex flex-wrap items-center gap-x-6 py-2">
        <Link href="/" className="mr-auto inline-flex min-h-[44px] items-center text-lg font-extrabold" style={{ fontStretch: '118%' }}>
          Rate My Employer
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-x-5">
          {LINKS.map(([href, label]) => item(href, label))}
          {account?.moderator && item('/admin', 'Moderate')}
          {account ? (
            <>
              {item('/account', 'My reviews')}
              <button type="button" onClick={signOut} className="min-h-[44px] underline-offset-8 hover:underline">Sign out</button>
            </>
          ) : item('/auth/login', 'Sign in')}
        </nav>
      </div>
      <div className="band" aria-hidden="true" />
    </header>
  );
}
