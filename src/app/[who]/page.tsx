// The page of a creator, at the creator's own name: /selly
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { bySlug, linkAt, rankOf, sync } from '@/lib/store';
import { langFor, me, where } from '@/lib/session';
import { EVENTS, STAR, eventById, levelFor } from '@/lib/brand';
import { CITIES } from '@/lib/geo';
import { EVENT_MEDIA } from '@/lib/media';
import { dates, tr } from '@/lib/i18n';
import { shopLink } from '@/lib/shop';
import { Fan } from '@/components/fan';

type P = { params: Promise<{ who: string }>; searchParams: Promise<Record<string, string>> };
export const dynamic = 'force-dynamic';
const find = async ({ params, searchParams }: P) => { const who = decodeURIComponent((await params).who).toLowerCase(), q = await searchParams, s = await sync(), c = bySlug(s, who) ?? ((await me(s)) && bySlug(s, who)), l = c && (q.v ? linkAt(s, c.code, q.v) : s.links.get(q.l ?? '')), ev = EVENTS.find(e => e.id === (q.ev ?? l?.to)) ?? eventById(c?.ev); return { s, c, l, ev, q }; };
export async function generateMetadata(p: P): Promise<Metadata> {
  const { c, ev, q } = await find(p); if (!c) return {};
  const lang = await langFor(q.lang), h = await headers(), base = new URL(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`), title = c.code === STAR ? `${ev.name}. ${tr(lang, 'sample')}` : tr(lang, 'invites', { name: c.name.split(' ')[0], event: ev.name }), description = `${dates(lang, ev.from, ev.to)}. ${tr(lang, 'where')}. ${tr(lang, 'perk')}.`;
  return { metadataBase: base, title, description, openGraph: { title, description, type: 'website', images: [{ url: `/og/${ev.id}.jpg`, width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
}
export default async function Page(p: P) {
  const { s, c, l, ev, q } = await find(p); if (!c) redirect('/');
  const w = await where(), mine = CITIES.filter(x => x.cc === (w.known ? w.cc : c.cc)).sort((a, b) => b.size - a.size)[0] ?? CITIES[c.city];
  const lang = await langFor(q.lang), shops = Object.fromEntries(EVENTS.map(e => [e.id, shopLink(s.conf.shop?.[e.id], c.code, e.id, l?.slug, l?.platform, lang)]));
  return <Fan key={ev.id} lang={lang} host={{ code: c.code, slug: c.slug, name: c.name, city: c.city, cc: c.cc, level: levelFor(c.tickets).n, spot: rankOf(s, c.code, x => x.city === c.city).rank, sold: c.sold }} ev={ev.id} link={l?.code === c.code ? l.slug : ''} cc={w.cc} near={mine.i} shops={shops} test={!s.conf.shop?.[ev.id]} />;
}
