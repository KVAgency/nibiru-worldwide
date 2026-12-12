'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { Count, Flag, Icon, act, ago } from '@/components/ui';
import { CITIES } from '@/lib/geo';
import { ACCENT, WORLDS } from '@/lib/brand';
import { cover } from '@/lib/media';
import { short } from '@/lib/i18n';
import { ORDER, big, growth, path, sum, who, type Day } from '@/lib/reach';
import { Arrow, Board, DAYS, Further, Path, Spark, Trend, Who, series, type Range } from './reach';
import { Err, HBars, INK, Plat, Seg, Wait, eur0, eur2, n0, toast, useHq, usePart } from './bits';

const Globe = dynamic(() => import('@/components/globe').then(m => m.Globe), { ssr: false });
const NOTES = [{ at: Date.UTC(2026, 9, 31, 22), text: 'New price, 1 Nov' }, { at: Date.UTC(2026, 11, 8, 22), text: 'New price, 9 Dec' }, { at: Date.UTC(2026, 11, 10, 22), text: 'New artist' }];
type What = 'people' | 'views' | 'visits' | 'tickets' | 'revenue';
const WHAT: [What, string][] = [['people', 'People reached'], ['views', 'Views'], ['visits', 'Visits'], ['tickets', 'Tickets'], ['revenue', 'Revenue']], KEY = { people: 'v', views: 'v', visits: 'c', tickets: 't', revenue: 'e' } as const, nameOf = (w: What) => WHAT.find(x => x[0] === w)![1];
const money = (n: number) => (n >= 1e6 ? `€${(n / 1e6).toFixed(2)}M` : n >= 1e5 ? `€${Math.round(n / 1e3)}k` : eur0(n));
const Part = ({ title, side, children }: { title: string; side?: React.ReactNode; children: React.ReactNode }) => <section className="mt-20"><div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="big text-[34px] md:text-[40px]">{title}</h2>{side}</div>{children}</section>;

export function Home() {
  const { world, real, go, person, pulse } = useHq(), { data: d, error, reload } = usePart('home', '', 3000), [t, setT] = useState(0), [range, setRange] = useState<Range>('90'), [what, setWhat] = useState<What>('people'), [tab, setTab] = useState<'films' | 'sales'>('films'), [slot, setSlot] = useState<HTMLElement | null>(null), chart = useRef<HTMLElement>(null), newest = useRef('');
  useEffect(() => { const i = setInterval(() => setT(Date.now()), 400); setSlot(document.getElementById('hq-slot')); return () => clearInterval(i); }, []);
  // A real sale comes in: the side list turns to the sales.
  useEffect(() => { const s = d?.sales[0]; if (!s) return; if (newest.current && newest.current !== s.id && !s.demo) setTab('sales'); newest.current = s.id; }, [d]);
  const gap = d ? d.now - Date.now() : 0, now = (t || Date.now()) + (Math.abs(gap) > 4000 ? gap : 0), drop = d?.drop, age = drop ? now - drop.at : 0, live = drop && age < drop.secs * 1000 + 20000;
  const hit: number[] = drop && live ? drop.wave.map((w: number, i: number) => (w >= 0 && w <= age ? i : -1)).filter((i: number) => i >= 0) : [], key = hit.length;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lit = useMemo(() => hit.map(i => ({ id: `${drop.id}-${i}`, lat: CITIES[i].lat, lng: CITIES[i].lng })), [key, drop?.id, live]), towns: number[] = d?.reach.all.towns ?? [], max = Math.max(1, ...towns);
  const has = !!d, dots = useMemo(() => CITIES.map(c => ({ lat: c.lat, lng: c.lng, w: Math.sqrt((towns[c.i] ?? 0) / max) })).filter(x => x.w > 0), [has, world, d?.totals.creators]); // eslint-disable-line react-hooks/exhaustive-deps
  const x = useMemo(() => {
    if (!d) return null; const all: Day[] = d.reach.days, month = range === '30', days = month ? all.slice(-30) : all, prev = month ? all.slice(-60, -30) : [];
    return { days, prev, p: path(days), q: path(prev), people: growth(days), before: growth(prev), mix: who(sum(days, 'v', 0), sum(days, 'v', 1)), board: month ? d.reach.lately : d.reach.all, month: sum(all.slice(-30), 'v') };
  }, [d, range]);
  if (!d || !x) return <><Err text={error} /><Wait h={620} /></>;
  const { p, q, days, board } = x, T = d.todo, pick = (w: What) => { setWhat(w); chart.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  const todo = [
    { n: T.due, name: 'people to write to', at: 'outreach', icon: 'send' }, { n: T.won, name: 'winners to recommend', at: 'winners', icon: 'trophy' }, { n: T.versions, name: 'versions beat the original', at: 'winners', icon: 'film' }, { n: T.check, name: 'sign-ups to check', at: 'creators', icon: 'users' }, { n: T.payEur, name: `owed to ${n0(T.pay)} creators`, at: 'money', icon: 'wallet', eur: true },
  ].filter(y => y.n > 0);
  const tiles: [What, number, number, (n: number) => string][] = [['views', p.views, q.views, big], ['visits', p.visits, q.visits, n0], ['tickets', p.tickets, q.tickets, n0], ['revenue', p.eur, q.eur, eur0]];
  const f = what === 'people' || what === 'views' ? big : what === 'revenue' ? money : n0, line = what === 'people' ? x.people.map(y => ({ at: y.at, v: y.p })) : series(days, KEY[what]), under = !x.prev.length ? undefined : what === 'people' ? x.before.map(y => y.p) : series(x.prev, KEY[what]).map(y => y.v);
  const split = world || what === 'people' ? undefined : (i: number): [string, string][] => (['bp', 'nb'] as const).map((w, k) => [WORLDS[w], f(days[i][KEY[what]][k])]);
  const when = <Seg label="Period" value={range} set={setRange} items={DAYS} />, events = board.events.filter((y: any) => y.e > 0).sort((a: any, b: any) => b.e - a.e);
  return (
    <>
      <Err text={error} />{slot && createPortal(when, slot)}
      <section className="relative -mx-4 -mt-[64px] h-[650px] overflow-hidden md:-mx-9 md:h-[690px]">
        <Globe dots={dots} pings={d.sales.map((s: any) => ({ id: s.id, lat: s.lat, lng: s.lng }))} lit={lit} accent={ACCENT[(world || 'bp') as 'bp']} className="!absolute inset-0 max-md:[&_span]:hidden" dist={2.5} shift={[0.02, 0.15]} focus={{ lat: 46, lng: 15 }} glow={0.5} drag label="Costinești" />
        <i className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black to-transparent" /><i className="pointer-events-none absolute inset-y-0 left-0 w-[58%] bg-gradient-to-r from-black/85 to-transparent" />
        <div className="pointer-events-none absolute left-4 top-[84px] md:left-9 md:top-[100px]">
          <div className="pointer-events-auto mb-6 md:hidden">{when}</div>
          {!real && <span className="tag mb-5 !h-8 !px-3.5 !text-[14px]">Sample season, our estimates</span>}
          <p className="text-[20px] font-medium md:text-[24px]">People reached</p>
          <Count n={p.people} f={big} className="big mt-1 block text-[104px] leading-[.95] md:text-[190px]" />
          <p className="mt-3 text-[17px] text-soft md:text-[19px]">{range === '30' ? 'In the last 30 days.' : 'In three months.'}{p.people > 0 && <> Each one saw <b className="tab font-semibold text-text">{(p.views / p.people).toFixed(1)}</b> videos.</>}</p>
          <dl className={`mt-8 flex-wrap gap-x-9 gap-y-4 ${live ? 'hidden' : 'flex'}`}>{[['Creators', n0(d.totals.creators)], ['Videos', n0(d.totals.posts)], ['Cities', n0(d.totals.cities)], ['Countries', n0(d.totals.countries)]].map(([k, v]) => <div key={k}><dd className="tab text-[24px] font-semibold">{v}</dd><dt className="text-[14.5px] text-soft">{k}</dt></div>)}</dl>
        </div>
        <div className="glass absolute bottom-24 right-9 top-[92px] hidden w-[340px] flex-col overflow-hidden rounded-[22px] lg:flex">
          <div className="flex gap-1 p-2">{([['films', 'Most watched'], ['sales', 'Sales']] as const).map(([k, n]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className="flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[15px] text-[15px] font-semibold text-soft transition-colors hover:text-white aria-pressed:bg-white/[.1] aria-pressed:text-white">{k === 'sales' && <span className="live" />}{n}</button>)}</div>
          {!(tab === 'films' ? d.watched : d.sales).length && <p className="grid flex-1 place-items-center text-[15px] text-soft">{tab === 'films' ? 'No videos yet' : 'No tickets yet'}</p>}
          {tab === 'films' ? <div className={`rows noscroll overflow-y-auto px-2 [mask-image:linear-gradient(#000_88%,transparent)] ${d.watched.length ? 'flex-1' : ''}`}>{d.watched.map((v: any, i: number) => <button key={v.id} type="button" onClick={() => go('winners?v=' + v.id)} className="flex w-full items-center gap-3.5 px-2.5 py-2.5 text-left hover:bg-white/[.04]"><span className="relative shrink-0"><img src={cover(v.media, true)} alt="" className="h-[58px] w-[44px] rounded-[9px] object-cover" /><b className="big absolute -left-1.5 -top-1.5 grid size-[22px] place-items-center rounded-full bg-white text-[12px] text-black">{i + 1}</b></span><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{v.name}</b><span className="flex items-center gap-1.5 text-[13.5px] text-soft"><Plat p={v.platform} s={14} /><span className="truncate">{v.hook}</span></span></span><b className="big text-[22px]">{big(v.views)}</b></button>)}</div>
            : <><div className={`rows noscroll overflow-y-auto px-2 [mask-image:linear-gradient(#000_88%,transparent)] ${d.sales.length ? 'flex-1' : ''}`}>{d.sales.map((s: any) => <button key={s.id} type="button" onClick={() => person(s.code)} className="pop flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-white/[.04]"><Flag cc={s.cc} w={22} /><span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{s.name}</b><span className="block truncate text-[13.5px] text-soft">{s.qty} × {s.ev}</span></span><span className="text-right"><b className="tab block text-[15px] font-semibold">€{n0(s.eur)}</b><span className="tab block text-[13px] text-dim">{s.self ? 'own link' : ago(s.at, now)}</span></span></button>)}</div>
              <button type="button" className="border-t border-edge py-3 text-[14.5px] font-medium text-soft hover:text-white" onClick={async () => { const r = await act('test'); if (r.error) toast(r.error, true); else { toast('Test ticket sold with code SELLY'); reload(); pulse(); } }}>Sell a test ticket</button></>}
        </div>
        {live && <Wave drop={drop} age={age} hit={key} />}
      </section>

      <section aria-label="In numbers" className="relative z-10 -mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] border border-edge bg-edge xl:grid-cols-4">{tiles.map(([k, v, b, g]) => <button key={k} type="button" aria-pressed={what === k} onClick={() => pick(k)} className="relative bg-[#08090a] px-4 pb-4 pt-5 text-left transition-colors hover:bg-[#101115] aria-pressed:bg-[#101115] md:px-6"><span className="flex items-center justify-between gap-2 text-[15px] text-soft md:text-[16px]">{nameOf(k)}{b > 0 && <Arrow x={v / b} />}</span><Count n={v} f={g} className="big mb-4 mt-2 block text-[34px] md:text-[50px]" /><Spark v={series(days, KEY[k]).map(y => y.v)} on={what === k} /></button>)}</section>

      <section ref={chart} className="mt-14"><div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h2 className="big text-[34px] md:text-[40px]">{nameOf(what)}</h2><Seg label="Curve" value={what} set={setWhat} items={WHAT} /></div><Trend key={what + range} data={line} before={under} f={f} notes={what === 'people' ? [] : NOTES} split={split} label={nameOf(what)} /></section>

      {p.views > 0 && <Part title="Who we reached"><Who people={p.people} mix={x.mix} board={board} /></Part>}
      <div className="mt-20"><Further now={x.month} /></div>
      {board.creators.length > 0 && <div className="mt-20"><Board board={board} people={p.people} /></div>}
      {p.visits > 0 && <Part title="From a view to a ticket"><Path p={p} /></Part>}
      {p.eur > 0 && <Part title="Revenue" side={<button type="button" className="btn ghost s" onClick={() => go('numbers')}>What it costs</button>}>
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <HBars f={eur0} rows={events.map((y: any) => ({ id: y.id, name: y.name, v: y.e, color: INK[y.world], tip: `${y.name}: ${n0(y.t)} tickets, ${eur0(y.e)}` }))} />
          <dl className="grid grid-cols-2 gap-x-8 gap-y-8">{([['From 1,000 views', p.views ? eur2((p.eur / p.views) * 1000) : ''], ['From one visit', p.visits ? eur2(p.eur / p.visits) : ''], ['Average order, Beach, Please!', sum(days, 'e', 0) ? eur0(ORDER[0]) : ''], ['Average order, NIBIRU', sum(days, 'e', 1) ? eur0(ORDER[1]) : '']] as [string, string][]).filter(y => y[1]).map(([k, v]) => <div key={k}><dd className="big text-[38px]">{v}</dd><dt className="mt-1.5 text-[15px] text-soft">{k}</dt></div>)}</dl>
        </div>
      </Part>}
      {d.top.length > 0 && <Part title="Best selling videos" side={<button type="button" className="btn ghost s" onClick={() => go('winners')}>All winners</button>}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{d.top.map((v: any) => <button key={v.id} type="button" onClick={() => go('winners?v=' + v.id)} className="group relative aspect-[9/14] overflow-hidden rounded-2xl text-left last:hidden sm:last:block"><img src={cover(v.media, true)} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" /><i className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/40" /><span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-0.5 text-[14px] font-bold text-black">{v.times.toFixed(1)}×</span><Plat p={v.platform} className="absolute right-3 top-3.5" /><span className="absolute inset-x-3 bottom-3"><b className="line-clamp-2 text-[14.5px] font-semibold leading-snug">{v.hook}</b><span className="mt-1.5 flex items-center gap-2 text-[13px] text-[#d4d7dc]"><Flag cc={v.cc} w={17} />{v.tickets} tickets</span></span></button>)}</div>
      </Part>}
      {todo.length + d.moves.length > 0 && <Part title="To do">
        {todo.length > 0 && <div className="mb-8 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-edge bg-edge lg:grid-cols-5">{todo.map((y, i) => <button key={y.name} type="button" onClick={() => go(y.at)} className={`group bg-[#08090a] px-5 py-5 text-left transition-colors hover:bg-[#101115] ${i === 0 && todo.length % 2 ? 'col-span-2 lg:col-span-1' : ''}`}><span className="flex items-center justify-between"><b className="big text-[36px]">{y.eur ? `€${y.n > 9999 ? `${Math.round(y.n / 1000)}k` : n0(y.n)}` : n0(y.n)}</b><Icon n={y.icon} s={20} className="text-dim transition-colors group-hover:text-a" /></span><span className="mt-1.5 block text-[14.5px] text-soft">{y.name}</span></button>)}</div>}
        <div className="grid gap-x-12 gap-y-8 lg:grid-cols-3">{d.moves.map((m: any) => <div key={m.id}><p className="text-[16.5px] font-semibold leading-snug">{m.title}</p><p className="mt-1.5 text-[15px] leading-snug text-soft">{m.why}</p><button type="button" className="btn ghost s mt-4" onClick={() => (m.id === 'gap' ? go('outreach') : go(`campaigns?to=${m.scope}&idea=${m.id}`))}>{m.act}</button></div>)}</div>
      </Part>}
      <details className="group mt-20 border-t border-edge pt-5 text-[15px] text-soft"><summary className="flex w-fit list-none items-center gap-2 font-medium text-text [&::-webkit-details-marker]:hidden">How we count<Icon n="plus" s={16} className="transition-transform group-open:rotate-45" /></summary><div className="mt-5 grid max-w-[980px] gap-x-12 gap-y-4 leading-relaxed md:grid-cols-2"><p><b className="font-semibold text-text">Views</b> come from every video a creator adds, read again every night.</p><p><b className="font-semibold text-text">People</b> are an estimate: views divided by how often one person sees us, at most 120 million people.</p><p><b className="font-semibold text-text">Visits, tickets and revenue</b> come from each creator’s own link and code.</p><p><b className="font-semibold text-text">Age, women and men, screens, hours and the steps in the shop</b> are our estimates until creators connect their statistics and the shop sends its orders.</p></div></details>
    </>
  );
}
/** One campaign while it travels: a day of reactions, played back in a minute. */
function Wave({ drop, age, hit }: { drop: any; age: number; hit: number }) {
  const p = Math.min(1, age / (drop.secs * 1000)), h = p * 24, clock = `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  return (
    <div className="glass pop absolute inset-x-4 bottom-16 rounded-[20px] px-6 py-5 md:left-9 md:right-[400px]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"><div className="min-w-0"><p className="truncate text-[15px] font-semibold">{drop.title}</p><p className="text-[14px] text-soft">{p < 1 ? 'Sent' : 'Finished'}, <span className="tab">{clock}</span> hours later</p></div><dl className="flex gap-6 md:gap-8">{[['cities', `${hit}/${drop.reach}`], ['posts', n0(drop.now.posts)], ['views', short(drop.now.views)], ['tickets', n0(drop.now.tickets)]].map(([k, v]) => <div key={k}><dd className="big tab text-[30px]">{v}</dd><dt className="mt-1 text-[13px] text-soft">{k}</dt></div>)}</dl></div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><i className="block h-full rounded-full bg-a transition-[width] duration-500 ease-linear" style={{ width: `${p * 100}%` }} /></div>
    </div>
  );
}
