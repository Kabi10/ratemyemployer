import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Rate My Employer: job reviews and official violations', template: '%s | Rate My Employer' },
  description: 'Read anonymous reviews from people who worked there, and check whether the government has penalized an employer.',
};
export const viewport: Viewport = { themeColor: [{ media: '(prefers-color-scheme: light)', color: '#eff6ff' }, { media: '(prefers-color-scheme: dark)', color: '#0b1020' }] };

// Runs before the page is drawn, so a dark page never flashes white
const THEME = `try{var t=localStorage.getItem('theme');if(t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3">Skip to content</a>
        <SiteHeader />
        <main id="main" className="shell flex-1 py-10">{children}</main>
        <footer className="border-t border-line/60 bg-surface/50">
          <nav aria-label="Footer" className="shell flex flex-wrap gap-x-6 py-4">
            {[['/about', 'About'], ['/report', 'Report a problem'], ['/terms', 'Terms'], ['/privacy', 'Privacy']].map(([href, label]) => (
              <Link key={href} href={href} className="inline-flex min-h-[44px] items-center hover:underline">{label}</Link>
            ))}
          </nav>
        </footer>
      </body>
    </html>
  );
}
