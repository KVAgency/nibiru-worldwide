import type { Metadata, Viewport } from 'next';
import { Anton, Geist, Geist_Mono, Sofia_Sans_Extra_Condensed } from 'next/font/google';
import './globals.css';

const ui = Geist({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--font-ui', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });
const anton = Anton({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--font-anton', display: 'swap', adjustFontFallback: false });
const cyr = Sofia_Sans_Extra_Condensed({ subsets: ['cyrillic'], variable: '--font-cyr', display: 'swap', preload: false });
export const metadata: Metadata = { title: 'NIBIRU Worldwide', description: 'Your own link for Beach, Please!, NIBIRU and Global Records. Get paid for every ticket.', robots: { index: false, follow: false }, manifest: '/manifest.webmanifest', appleWebApp: { capable: true, title: 'Worldwide', statusBarStyle: 'black' }, icons: { icon: '/icon.svg', apple: '/icon-192.png' } };
export const viewport: Viewport = { themeColor: '#000000', width: 'device-width', initialScale: 1, viewportFit: 'cover' };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${ui.variable} ${mono.variable} ${anton.variable} ${cyr.variable}`}><body className="bg-black font-sans">{children}</body></html>;
}
