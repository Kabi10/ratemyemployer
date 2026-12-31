import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Rate My Employer: job reviews and official violations', template: '%s | Rate My Employer' },
  description: 'Read anonymous reviews from people who worked there, and check whether the government has penalized an employer.',
};
export const viewport: Viewport = { themeColor: '#14213D' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3">Skip to content</a>
        <SiteHeader />
        <main id="main" className="shell flex-1 py-10">{children}</main>
        <footer className="border-t border-line bg-white">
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
