'use client';
import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Count, Flag, Icon, Poster, act, ago } from '@/components/ui';
import { CITIES } from '@/lib/geo';
import { ACCENT } from '@/lib/brand';
import { cover } from '@/lib/media';
import { short } from '@/lib/i18n';
import { Days, Err, HBars, INK, Plat, Wait, eur0, n0, toast, useHq, usePart } from './bits';

const Globe = dynamic(() => import('@/components/globe').then(m => m.Globe), { ssr: false });
const PRICE = [{ at: Date.UTC(2026, 9, 31, 22), text: 'New price, 1 Nov' }, { at: Date.UTC(2026, 11, 8, 22), text: 'New price, 9 Dec' }];

export function Home() {
  const { world, go, person, pulse } = useHq(), { data: d, error, reload } = usePart('home', '', 2500), [t, setT] = useState(0);
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 400); return () => clearInterval(i); }, []);
  const gap = d ? d.now - Date.now() : 0, now = (t || Date.now()) + (Math.abs(gap) > 4000 ? gap : 0), drop = d?.drop, age = drop ? now - drop.at : 0, live = drop && age < drop.secs * 1000 + 20000;
  const hit: number[] = drop && live ? drop.wave.map((w: number, i: number) => (w >= 0 && w <= age ? i : -1)).filter((i: number) => i >= 0) : [], key = hit.length;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lit = useMemo(() => hit.map(i => ({ id: `${drop.id}-${i}`, lat: CITIES[i].lat, lng: CITIES[i].lng })), [key, drop?.id, live]), max = d ? Math.max(1, ...d.totals.per) : 1;
  const has = !!d, dots = useMemo(() => (d ? CITIES.map(c => ({ lat: c.lat, lng: c.lng, w: Math.sqrt(d.totals.per[c.i] / max) })).filter(x => x.w > 0) : []), [has, world, d?.totals.creators]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!d) return <><Err text={error} /><Wait h={620} /></>;
  const series = [{ id: 'bp', name: 'Beach, Please!', color: INK.bp }, { id: 'nb', name: 'NIBIRU', color: INK.nb }].filter(s => !world || s.id === world), T = d.todo;
  const todo = [
    { n: T.due, name: 'people to write to', at: 'outreach', icon: 'send' }, { n: T.won, name: 'winners to recommend', at: 'winners', icon: 'trophy' }, { n: T.versions, name: 'versions beat the original', at: 'winners', icon: 'film' }, { n: T.check, name: 'sign-ups to check', at: 'creators', icon: 'users' }, { n: T.payEur, name: `owed to ${n0(T.pay)} creators`, at: 'money', icon: 'wallet', eur: true },
  ].filter(x => x.n > 0);
  return (
    <>
      <Err text={error} />
      <section className="relative -mx-4 -mt-[64px] h-[640px] overflow-hidden md:-mx-9 md:h-[700px]">
        <Globe dots={dots} pings={d.sales.map((s: any) => ({ id: s.id, lat: s.lat, lng: s.lng }))} lit={lit} accent={ACCENT[(world || 'bp') as 'bp']} className="!absolute inset-0" dist={2.6} shift={[-0.02, 0.17]} focus={{ lat: 46, lng: 15 }} glow={0.5} drag label="Costinești" />
        <i className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" /><i className="pointer-events-none absolute inset-y-0 left-0 w-[46%] bg-gradient-to-r from-black/75 to-transparent" />
        <div className="pointer-events-none absolute left-4 top-[84px] md:left-9 md:top-[96px]">
          <p className="text-[16px] font-medium text-soft">Tickets sold by creators</p>
          <Count n={d.totals.tickets} className="big mt-1 block text-[84px] leading-none md:text-[124px]" />
          <p className="mt-3 text-[17px]"><b className="tab font-semibold">{eur0(d.totals.eur)}</b> <span className="text-soft">in sales</span></p>
          <dl className="mt-8 grid w-fit grid-cols-2 gap-x-10 gap-y-5">{[['Creators', n0(d.totals.creators)], ['Posts', n0(d.totals.posts)], ['Views', short(d.totals.views)], ['Clicks', n0(d.totals.clicks)], ['Cities', `${d.totals.cities} of ${CITIES.length}`], ['Paid per ticket', d.totals.tickets ? `€${(d.totals.earned / d.totals.tickets).toFixed(2)}` : '€0']].map(([k, v]) => <div key={k}><dt className="text-[14px] text-soft">{k}</dt><dd className="tab mt-0.5 text-[23px] font-semibold">{v}</dd></div>)}</dl>
        </div>
        <div className="glass absolute bottom-24 right-9 top-[92px] hidden w-[330px] flex-col overflow-hidden rounded-[20px] lg:flex">
          <p className="flex items-center gap-2.5 px-5 pb-3 pt-4 text-[15px] font-semibold"><span className="live" />Sales</p>
          <div className="rows noscroll flex-1 overflow-y-auto px-2 [mask-image:linear-gradient(#000_86%,transparent)]">{d.sales.map((s: any) => <button key={s.id} type="button" onClick={() => person(s.code)} className="pop flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-white/[.04]"><Flag cc={s.cc} w={22} /><span className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-semibold">{s.name}</b><span className="block truncate text-[13px] text-soft">{s.qty} × {s.ev}</span></span><span className="text-right"><b className="tab block text-[14.5px] font-semibold">€{n0(s.eur)}</b><span className="tab block text-[12.5px] text-dim">{s.self ? 'own link' : ago(s.at, now)}</span></span></button>)}</div>
          <button type="button" className="border-t border-edge py-3 text-[14px] font-medium text-soft hover:text-white" onClick={async () => { const r = await act('test'); if (r.error) toast(r.error, true); else { toast('Test ticket sold with code SELLY'); reload(); pulse(); } }}>Sell a test ticket</button>
        </div>
        {live && <Wave drop={drop} age={age} hit={key} />}
      </section>

      {todo.length > 0 && <section aria-label="Today" className="relative z-10 -mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-edge bg-edge lg:grid-cols-5">{todo.map((x, i) => <button key={x.name} type="button" onClick={() => go(x.at)} className={`group bg-[#08090a] px-5 py-5 text-left transition-colors hover:bg-[#101115] ${i === 0 && todo.length % 2 ? 'col-span-2 lg:col-span-1' : ''}`}><span className="flex items-center justify-between"><b className="big text-[40px]">{x.eur ? `€${x.n > 9999 ? `${(x.n / 1000).toFixed(1)}k` : n0(x.n)}` : n0(x.n)}</b><Icon n={x.icon} s={20} className="text-dim transition-colors group-hover:text-a" /></span><span className="mt-1.5 block text-[14.5px] text-soft">{x.name}</span></button>)}</section>}

      <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <section><div className="mb-4 flex flex-wrap items-baseline justify-between gap-3"><h2 className="text-[19px] font-semibold">Tickets per day</h2>{series.length > 1 && <p className="flex gap-5 text-[14px] text-soft">{series.map(s => <span key={s.id} className="flex items-center gap-2"><i className="h-[3px] w-4 rounded" style={{ background: s.color }} />{s.name}</span>)}</p>}</div><Days data={d.days} series={series} notes={PRICE} h={270} /></section>
        <section><h2 className="mb-4 text-[19px] font-semibold">Tickets by event</h2><HBars rows={d.byEvent.map((e: any) => ({ id: e.id, name: e.name, v: e.tickets, color: INK[e.world], tip: `${e.name}: ${n0(e.tickets)} tickets, ${eur0(e.eur)}` }))} /></section>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
        <section><div className="mb-4 flex items-baseline justify-between"><h2 className="text-[19px] font-semibold">Best selling videos</h2><button type="button" className="text-[14.5px] font-medium text-soft hover:text-white" onClick={() => go('winners')}>All winners</button></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{d.top.map((v: any) => <button key={v.id} type="button" onClick={() => go('winners?v=' + v.id)} className="group relative aspect-[9/15] overflow-hidden rounded-2xl text-left last:hidden sm:last:block"><img src={cover(v.media, true)} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" /><i className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/40" /><span className="absolute left-3 top-3 rounded-full bg-a px-2.5 py-0.5 text-[14px] font-bold text-on">{v.times.toFixed(1)}×</span><Plat p={v.platform} className="absolute right-3 top-3.5" /><span className="absolute inset-x-3 bottom-3"><b className="line-clamp-2 text-[14.5px] font-semibold leading-snug">{v.hook}</b><span className="mt-1.5 flex items-center gap-2 text-[13px] text-[#d4d7dc]"><Flag cc={v.cc} w={17} />{v.tickets} tickets</span></span></button>)}</div>
          <h2 className="mb-5 mt-12 text-[19px] font-semibold">Creator line-up</h2><Poster rows={d.lineup} plan={[1, 2, 4, 6, 8]} />
        </section>
        <section><h2 className="mb-2 text-[19px] font-semibold">What to do next</h2><div className="rows">{d.moves.map((m: any) => <div key={m.id} className="py-4"><p className="text-[15.5px] font-semibold leading-snug">{m.title}</p><p className="mt-1 text-[14.5px] leading-snug text-soft">{m.why}</p><button type="button" className="btn ghost xs mt-3" onClick={() => (m.id === 'gap' ? go('outreach') : go(`campaigns?to=${m.scope}&idea=${m.id}`))}>{m.act}</button></div>)}</div></section>
      </div>
    </>
  );
}
/** One campaign while it travels: a day of reactions, played back in a minute. */
function Wave({ drop, age, hit }: { drop: any; age: number; hit: number }) {
  const p = Math.min(1, age / (drop.secs * 1000)), h = p * 24, clock = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  return (
    <div className="glass pop absolute inset-x-4 bottom-16 rounded-[20px] px-6 py-5 md:left-9 md:right-[400px]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"><div className="min-w-0"><p className="truncate text-[15px] font-semibold">{drop.title}</p><p className="text-[14px] text-soft">{p < 1 ? 'Sent' : 'Finished'}, <span className="tab">{clock}</span> hours later</p></div><dl className="flex gap-8">{[['cities', `${hit} of ${drop.reach}`], ['posts', n0(drop.now.posts)], ['views', short(drop.now.views)], ['tickets', n0(drop.now.tickets)]].map(([k, v]) => <div key={k}><dd className="big tab text-[30px]">{v}</dd><dt className="mt-1 text-[13px] text-soft">{k}</dt></div>)}</dl></div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><i className="block h-full rounded-full bg-a transition-[width] duration-500 ease-linear" style={{ width: `${p * 100}%` }} /></div>
    </div>
  );
}
