import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { langFor, where } from '@/lib/session';
import { sync, totals } from '@/lib/store';
import { CITIES } from '@/lib/geo';
import { rulesNow } from '@/lib/label';
import { RUNS, type World } from '@/lib/brand';
import { Join } from '@/components/join';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const h = await headers(), base = new URL(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`), title = 'NIBIRU Worldwide', description = 'Your own link for Beach, Please!, NIBIRU and Global Records. Get paid for every ticket.';
  return { metadataBase: base, title, description, openGraph: { title, description, type: 'website', images: [{ url: '/og/world.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
}
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams, s = await sync(), w = await where(), city = q.city !== undefined && CITIES[+q.city] ? +q.city : undefined;
  return <Join lang={await langFor(q.lang)} cc={w.cc} name={(q.name ?? '').slice(0, 24)} city={city} run={RUNS[q.run as World] ? (q.run as World) : ''} per={totals(s, false, Date.now()).per} test={rulesNow(s).test} />;
}
