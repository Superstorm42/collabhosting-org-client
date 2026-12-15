import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { SessionProvider } from '@/lib/session';
import { Header } from '@/components/header';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

export const metadata: Metadata = { title: 'Collabhosting for Organizations', robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: '#eff6ff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <SessionProvider>
          <Header />
          <main id="main" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
