import type { Metadata } from 'next';
import { langFor } from '@/lib/session';
import { ArtistHome } from '@/components/artist-home';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Global Records', robots: { index: false } };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams; return <ArtistHome lang={await langFor(q.lang)} as={(q.as ?? '').slice(0, 30)} />;
}
