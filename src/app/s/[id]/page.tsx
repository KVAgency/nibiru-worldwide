import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { sync } from '@/lib/store';
import { langFor } from '@/lib/session';
import { eventById } from '@/lib/brand';
import { songCard } from '@/lib/label';
import { short } from '@/lib/i18n';
import { SongPage } from '@/components/song';

export const dynamic = 'force-dynamic';
type P = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = await sync(), t = s.tracks.get((await params).id); return t && !t.stopped ? { title: `${t.title}, ${s.artists.get(t.by)?.name ?? ''}`, description: 'Global Records on NIBIRU Worldwide' } : {}; }
export default async function Page({ params, searchParams }: P) {
  const id = (await params).id, q = await searchParams, s = await sync(), k = s.tracks.get(id); if (!k || k.stopped || !k.step) redirect('/'); const x = songCard(s, k, Date.now());
  const l = s.links.get(q.l ?? ''), c = l ? s.creators.get(l.code) : undefined;
  return <SongPage lang={await langFor(q.lang)} song={x} by={c && { name: c.name, city: c.city, cc: c.cc, code: c.code }} views={short(x.f.views)} videos={x.f.paid + x.f.free} top={x.f.streams.slice(0, 6).map(y => y.cc)} live={{ name: eventById('bp27').name, href: c ? `/c/${c.code}?song=${id}${l ? `&l=${l.slug}` : ''}` : `/join?from=song` }} />;
}
