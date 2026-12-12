import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { artistWords } from '@/lib/artist-words';
import { rulesNow } from '@/lib/label';
import { langFor } from '@/lib/session';
import { sync } from '@/lib/store';
import { ArtistsPage } from '@/components/artist-send';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const h = await headers(), base = new URL(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`), w = artistWords(await langFor()), title = `Global Records: ${w.h1}`, description = w.sub;
  return { metadataBase: base, title, description, openGraph: { title, description, type: 'website', images: [{ url: '/og/world.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
}
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return <ArtistsPage lang={await langFor((await searchParams).lang)} rules={rulesNow(await sync())} />;
}
