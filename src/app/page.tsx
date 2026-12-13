import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { lineup, sync, totals } from '@/lib/store';
import { langFor, where } from '@/lib/session';
import { BRAND, STAR } from '@/lib/brand';
import { site } from '@/lib/site';
import { how } from '@/lib/how';
import { peopleOf } from '@/lib/reach';
import { CITIES } from '@/lib/geo';
import { Calc, Cities, Foot, Hero, LineUp, Music, Nav, Ways, Winner } from '@/components/landing';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const h = await headers(), base = new URL(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`), title = 'NIBIRU Worldwide', description = 'Your own link for Beach, Please!, NIBIRU and Global Records. Get paid for every ticket.';
  return { metadataBase: base, title, description, openGraph: { title, description, type: 'website', images: [{ url: '/og/world.jpg', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image' } };
}
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const q = await searchParams, s = await sync(), lang = await langFor(q.lang), w = await where(), by = q.by && q.by !== STAR ? s.creators.get(q.by)?.name : undefined, t = totals(s, false, Date.now());
  const pick = (f: object, n = 28) => lineup(s, f, n + 1).filter(c => c.code !== STAR).slice(0, n).map(({ name, tickets, code, real }) => ({ name, tickets, code, real })), max = Math.max(...t.per), open = CITIES.filter(c => c.cc === w.cc).sort((a, b) => b.size - a.size).find(c => t.per[c.i] < 10) ?? CITIES[0];
  return (
    <main lang={lang} className="overflow-x-clip">
      <Nav lang={lang} />
      <Hero lang={lang} by={by} near={open.i} dots={CITIES.map(c => ({ lat: c.lat, lng: c.lng, w: Math.sqrt(t.per[c.i] / max) }))} first={{ people: Math.round(peopleOf(t.views)), paid: Math.round(t.earned), creators: t.creators, countries: t.countries }} />
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-14 gap-y-6 px-5 pt-8 md:px-10"><img src="/marks/bp.svg" alt="Beach, Please!" className="h-[112px]" /><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[34px]" /><span className="text-[25px] font-semibold tracking-tight">Global Records</span></div>
      <Ways lang={lang} />
      <Calc lang={lang} />
      <Winner lang={lang} />
      <Music lang={lang} />
      <LineUp lang={lang} world={pick({})} europe={pick({ eu: true })} home={pick({ cc: w.cc })} cc={w.cc} />
      <Cities lang={lang} cc={w.cc} start={open.i} />
      <Foot lang={lang} />
      <footer className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-x-10 gap-y-4 px-5 py-10 text-[14px] text-dim md:px-10"><p className="max-w-[46rem]">{BRAND.by} Artists and songs are real. Creators, views, sales and every number around them are invented sample data. Rates and gifts are drafts. Photos: Beach, Please! and NIBIRU.</p><p className="flex flex-wrap gap-x-7 gap-y-3"><a href="/how" className="hover:text-white">{how(lang).name}</a><a href="/app" className="hover:text-white">{site(lang).nav[4]}</a><a href="/hq" className="hover:text-white">Team</a><a href="/review" className="hover:text-white">Links</a></p></footer>
    </main>
  );
}
