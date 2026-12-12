import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { sync } from '@/lib/store';
import { langFor } from '@/lib/session';
import { songStats } from '@/lib/hq';
import { SONGS } from '@/lib/content';
import { short } from '@/lib/i18n';
import { SongPage } from '@/components/song';

export const dynamic = 'force-dynamic';
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const id = (await params).id, x = SONGS.find(y => y.id === id); return x ? { title: `${x.title}, ${x.artist}`, description: 'Global Records on NIBIRU Worldwide' } : {}; }
export default async function Page({ params, searchParams }: P) {
  const id = (await params).id, q = await searchParams, s = await sync(), x = songStats(s, false).find(y => y.id === id); if (!x) redirect('/');
  const l = s.links.get(q.l ?? ''), c = l ? s.creators.get(l.code) : undefined;
  return <SongPage lang={await langFor(q.lang)} song={x} by={c && { name: c.name, city: c.city, cc: c.cc, code: c.code }} views={short(x.views)} videos={x.videos} top={x.cc.map(y => y.cc)} />;
}
