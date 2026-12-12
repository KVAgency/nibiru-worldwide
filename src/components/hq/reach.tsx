'use client';
// The parts of the first team screen: the curve, the people behind the views, the leaderboard, the planner.
import { useEffect, useRef, useState } from 'react';
import { Count, Face, Flag, Icon } from '@/components/ui';
import { AGES, DEVICES, HOURS, big, month, type Day, type Key } from '@/lib/reach';
import { Level, Plat, Seg, n0, useHq } from './bits';

export type Range = '30' | '90';
export const DAYS: [Range, string][] = [['30', '30 days'], ['90', '3 months']];
const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/Bucharest' });
const nice = (m: number) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, m)))), x = m / p; return (x <= 1 ? 1 : x <= 1.5 ? 1.5 : x <= 2 ? 2 : x <= 3 ? 3 : x <= 4 ? 4 : x <= 5 ? 5 : x <= 8 ? 8 : 10) * p; };
/** A soft line through the points that never goes above or below them. */
const curve = (p: [number, number][]) => p.map(([x, y], i) => { if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`; const [a, b] = p[i - 1], m = (a + x) / 2; return `C${m.toFixed(1)} ${b.toFixed(1)} ${m.toFixed(1)} ${y.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');

/** One number, day by day. The last point is today, so far. A thin line shows the 30 days before. */
export function Trend({ data, before, f, notes = [], split, label, h = 330 }: { data: { at: number; v: number }[]; before?: number[]; f: (n: number) => string; notes?: { at: number; text: string }[]; split?: (i: number) => [string, string][]; label: string; h?: number }) {
  const box = useRef<HTMLDivElement>(null), [W, setW] = useState(980), [i, setI] = useState<number | null>(null);
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  const L = 58, R = 12, T = 30, B = 30, n = data.length, most = Math.max(0, ...data.map(d => d.v), ...(before ?? [])), top = nice(Math.max(1, most)), x = (k: number) => L + (k / Math.max(1, n - 1)) * (W - L - R), y = (v: number) => T + (1 - v / top) * (h - T - B), pts = data.map((d, k) => [x(k), y(d.v)] as [number, number]), full = pts.slice(0, -1), every = Math.ceil(n / Math.max(2, Math.floor(W / 130)));
  const at = (ev: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); setI(Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - r.left - L) / (W - L - R)) * (n - 1))))); };
  return (
    <div ref={box} className="relative select-none" style={{ height: h }} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setI(null)}>
      <svg width={W} height={h} role="img" aria-label={`${label}, day by day. The last full day: ${f(data[n - 2]?.v ?? 0)}.`}>
        <defs><linearGradient id="trend" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--a)" stopOpacity=".34" /><stop offset="1" stopColor="var(--a)" stopOpacity="0" /></linearGradient></defs>
        {(most ? [0, 0.5, 1] : [0]).map(k => <g key={k}><path d={`M${L} ${y(top * k)}H${W - R}`} stroke="#1c1e24" /><text x={L - 12} y={y(top * k) + 4} textAnchor="end" fontSize="13" fill="#8a8e96" className="tab">{f(top * k)}</text></g>)}
        {data.map((d, k) => (n - 1 - k) % every === 0 && <text key={k} x={x(k)} y={h - 7} textAnchor={k === n - 1 ? 'end' : 'middle'} fontSize="13" fill="#8a8e96">{day(d.at)}</text>)}
        {before && before.length > 1 && <path d={curve(before.map((v, k) => [x(k), y(v)]))} fill="none" stroke="#5b626d" strokeWidth="1.5" />}
        <path d={`${curve(full)}L${full.at(-1)![0]} ${h - B}L${L} ${h - B}Z`} fill="url(#trend)" /><path d={curve(full)} fill="none" stroke="var(--a)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${full.at(-1)!.join(' ')}L${pts.at(-1)!.join(' ')}`} stroke="var(--a)" strokeWidth="2" strokeDasharray="2 5" strokeLinecap="round" opacity=".7" />
        {notes.map((t, j) => { const k = data.findIndex(d => d.at === t.at), up = T - 4 + (j % 2) * 19; return k < 1 || k > n - 2 ? null : <g key={t.text}><path d={`M${x(k)} ${up - 10}V${h - B}`} stroke="#fff" opacity=".16" /><text x={x(k) - 7} y={up} textAnchor="end" fontSize="13" fill="#c9ccd2">{t.text}</text></g>; })}
        {i !== null && <g><path d={`M${x(i)} ${T - 6}V${h - B}`} stroke="#fff" opacity=".4" /><circle cx={x(i)} cy={y(data[i].v)} r="6" fill="var(--a)" stroke="#000" strokeWidth="2.5" /></g>}
      </svg>
      {i !== null && <div className="glass pointer-events-none absolute top-0 z-10 w-[196px] rounded-2xl px-4 py-3" style={{ left: Math.max(0, Math.min(W - 196, x(i) + (x(i) > W / 2 ? -212 : 16))) }}><p className="text-[13.5px] text-soft">{day(data[i].at)}{i === n - 1 ? ', so far' : ''}</p><p className="tab mt-0.5 text-[22px] font-semibold leading-tight">{f(data[i].v)}</p>{split?.(i).map(([k, v]) => <p key={k} className="mt-1 flex justify-between text-[13.5px] text-soft">{k}<b className="tab font-semibold text-text">{v}</b></p>)}{before?.[i] !== undefined && <p className="mt-1 flex justify-between text-[13.5px] text-soft">30 days before<b className="tab font-semibold text-text">{f(before[i])}</b></p>}</div>}
    </div>
  );
}
export function Spark({ v, on }: { v: number[]; on: boolean }) { const m = Math.max(1e-6, ...v), p = v.slice(0, -1).map((x, k) => [(k / Math.max(1, v.length - 2)) * 200, 38 - (x / m) * 34] as [number, number]); return <svg viewBox="0 0 200 40" preserveAspectRatio="none" className="block h-10 w-full" aria-hidden><path d={curve(p)} fill="none" stroke={on ? 'var(--a)' : '#6b717b'} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /></svg>; }

/* ---------- who they are ---------- */
const H3 = ({ children }: { children: React.ReactNode }) => <h3 className="mb-5 text-[17px] font-semibold">{children}</h3>;
/** A whole, cut into its parts. The first part carries the colour. */
function Cut({ rows }: { rows: [string, number][] }) {
  const ink = ['var(--a)', '#8b929d', '#4a505a'];
  return <div><div className="flex h-[26px] gap-[3px]">{rows.map(([k, v], i) => <i key={k} title={`${k} ${v.toFixed(0)}%`} className={`block min-w-[4px] ${i ? '' : 'rounded-l-[7px]'} ${i === rows.length - 1 ? 'rounded-r-[7px]' : ''}`} style={{ flex: v, background: ink[i] }} />)}</div><p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[15px] text-soft">{rows.map(([k, v], i) => <span key={k} className="flex items-center gap-2"><i className="size-[10px] rounded-[3px]" style={{ background: ink[i] }} />{k}<b className="tab font-semibold text-text">{v.toFixed(0)}%</b></span>)}</p></div>;
}
const Bars = ({ rows, all }: { rows: { id: string; el: React.ReactNode; v: number; n: string }[]; all: number }) => { const m = Math.max(1e-6, ...rows.map(r => r.v)); return <div className="space-y-[3px]">{rows.map(r => <div key={r.id} className="relative isolate flex h-[38px] items-center gap-3 overflow-hidden rounded-[9px] px-3 text-[15px]"><i className="absolute inset-y-0 left-0 -z-10 rounded-[9px] bg-[linear-gradient(90deg,rgb(var(--aglow)/.1),rgb(var(--aglow)/.3))]" style={{ width: `${Math.max(1.5, (r.v / m) * 100)}%` }} /><span className="flex min-w-0 flex-1 items-center gap-2.5 truncate font-medium">{r.el}</span><b className="tab font-semibold">{r.n}</b><span className="tab w-10 text-right text-[14px] text-soft">{all ? ((r.v / all) * 100).toFixed(0) : 0}%</span></div>)}</div>; };
export function Who({ people, mix, board }: { people: number; mix: { ages: number[]; women: number }; board: any }) {
  const all = board.platforms.reduce((a: number, p: any) => a + p.v, 0), top = Math.max(...mix.ages), peak = HOURS.indexOf(Math.max(...HOURS)), n = (v: number) => big((people * v) / Math.max(1, all));
  return (
    <div className="grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-2 xl:grid-cols-3">
      <section><H3>Age</H3><div className="flex h-[236px] items-end gap-2.5">{mix.ages.map((v, i) => <div key={AGES[i]} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center"><b className={`big flex justify-center whitespace-nowrap ${v === top ? 'text-[34px] text-a' : 'text-[24px]'}`}>{v.toFixed(0)}%</b><i className="mt-2 block rounded-t-[8px]" style={{ height: `${(v / top) * 66}%`, background: v === top ? 'linear-gradient(var(--a), rgb(var(--aglow) / .35))' : 'linear-gradient(#70767f, #2c3037)' }} /></div>)}</div><div className="mt-3 flex gap-2.5 text-center">{AGES.map((a, i) => <span key={a} className="min-w-0 flex-1 text-[13.5px] leading-tight text-soft">{a}<b className="tab mt-1 block text-[14.5px] font-semibold text-text">{big((people * mix.ages[i]) / 100)}</b></span>)}</div></section>
      <section className="lg:order-none"><H3>Countries</H3><Bars all={all} rows={[...board.countries].sort((a: any, b: any) => b.v - a.v).slice(0, 8).map((c: any) => ({ id: c.id, v: c.v, n: n(c.v), el: <><Flag cc={c.cc} w={22} />{c.name}</> }))} /></section>
      <section><H3>Cities</H3><Bars all={all} rows={[...board.cities].sort((a: any, b: any) => b.v - a.v).slice(0, 8).map((c: any) => ({ id: c.id, v: c.v, n: n(c.v), el: <><Flag cc={c.cc} w={22} />{c.name}</> }))} /></section>
      <section className="space-y-9"><div><H3>Women and men</H3><Cut rows={[['Women', mix.women], ['Men', 100 - mix.women]]} /></div><div><H3>Screen</H3><Cut rows={DEVICES} /></div></section>
      <section><H3>Where they watch</H3><Bars all={all} rows={board.platforms.map((p: any) => ({ id: p.id, v: p.v, n: n(p.v), el: <><Plat p={p.id} s={20} />{p.id}</> }))} /></section>
      <section><H3>When they watch</H3><div className="flex h-[112px] items-end gap-[3px]" role="img" aria-label={`Most views at ${peak}:00`}>{HOURS.map((v, i) => <i key={i} title={`${String(i).padStart(2, '0')}:00, ${v}%`} className="block flex-1 rounded-t-[3px]" style={{ height: `${(v / HOURS[peak]) * 100}%`, background: i >= 19 && i <= 22 ? 'var(--a)' : '#4a505a' }} />)}</div><p className="tab mt-2 flex justify-between text-[13.5px] text-soft"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span></p></section>
    </div>
  );
}

/* ---------- leaderboard ---------- */
export function Board({ board, people }: { board: any; people: number }) {
  const { person } = useHq(), [who, setWho] = useState<'creators' | 'cities' | 'countries'>('creators'), [by, setBy] = useState<'v' | 't'>('v'), rows = [...board[who]].sort((a: any, b: any) => b[by] - a[by] || b.v - a.v).slice(0, 10), m = Math.max(1, ...rows.map((r: any) => r[by])), all = board.platforms.reduce((a: number, p: any) => a + p.v, 0);
  return (
    <section>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4"><h2 className="big text-[34px] md:text-[40px]">Leaderboard</h2><div className="flex flex-wrap gap-2.5"><Seg label="Who" value={who} set={setWho} items={[['creators', 'Creators'], ['cities', 'Cities'], ['countries', 'Countries']]} /><Seg label="Sorted by" value={by} set={setBy} items={[['v', 'Views'], ['t', 'Tickets']]} /></div></div>
      <div className="mb-2 hidden grid-cols-[56px_minmax(0,1.5fr)_minmax(0,1.6fr)_110px_110px_100px] gap-x-5 px-3 text-[14px] text-dim md:grid"><span /><span /><span>Views</span><span className="text-right">People</span><span className="text-right">Visits</span><span className="text-right">Tickets</span></div>
      <ol className="space-y-[3px]">{rows.map((r: any, i: number) => {
        const T = who === 'creators' ? 'button' : 'div';
        return <li key={r.id}><T {...(who === 'creators' ? { type: 'button' as const, onClick: () => person(r.id) } : {})} className={`grid w-full grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-x-4 rounded-[14px] px-3 text-left transition-colors md:grid-cols-[56px_minmax(0,1.5fr)_minmax(0,1.6fr)_110px_110px_100px] md:gap-x-5 ${i ? 'min-h-[58px] hover:bg-white/[.05]' : 'min-h-[78px] bg-white/[.06]'}`}>
          <span className={`big tab ${i ? 'text-[26px] text-soft' : 'text-[44px] text-a'}`}>{i + 1}</span>
          <span className="flex min-w-0 items-center gap-3.5">{who === 'creators' ? <Face name={r.name} s={i ? 38 : 52} /> : <Flag cc={r.cc} w={i ? 32 : 42} />}<span className="min-w-0"><b className={`block truncate font-semibold ${i ? 'text-[16px]' : 'text-[19px]'}`}>{r.name}</b><span className="flex items-center gap-2 truncate text-[14px] text-soft">{who === 'creators' ? <><Flag cc={r.cc} w={17} />{r.city}<span className="hidden xl:inline"><Level n={r.level} /></span></> : `${n0(r.n)} creators`}</span></span></span>
          <span className="hidden items-center gap-4 md:flex"><i className="block h-[12px] rounded-r-[5px]" style={{ width: `${Math.max(1, (r[by] / m) * 70)}%`, background: i ? '#5b626d' : 'var(--a)' }} /><b className="tab text-[17px] font-semibold">{big(r.v)}</b></span>
          <span className="tab hidden text-right text-[16px] md:block">{big((people * r.v) / Math.max(1, all))}</span><span className="tab hidden text-right text-[16px] md:block">{n0(r.c)}</span><b className="tab hidden text-right text-[17px] font-semibold md:block">{n0(r.t)}</b>
          <span className="text-right md:hidden"><b className="tab block text-[17px] font-semibold">{by === 'v' ? big(r.v) : n0(r.t)}</b><span className="tab text-[13.5px] text-soft">{by === 'v' ? `${n0(r.t)} tickets` : `${big(r.v)} views`}</span></span>
        </T></li>;
      })}</ol>
    </section>
  );
}

/* ---------- how far it can go ---------- */
const LEFT = Math.max(1, (Date.UTC(2027, 6, 7) - Date.now()) / (30 * 864e5));
export function Further({ now }: { now: number }) {
  const [a, setA] = useState(1200), [b, setB] = useState(75000), [c, setC] = useState(24), m = month(a, b, c);
  const row = (name: string, v: number, set: (n: number) => void, min: number, max: number, step: number) => <label className="block"><span className="flex items-baseline justify-between gap-4 text-[16px] text-soft">{name}<b className="tab text-[24px] font-semibold text-text">{n0(v)}</b></span><input type="range" min={min} max={max} step={step} value={v} onChange={ev => set(+ev.target.value)} style={{ ['--v' as string]: `${((v - min) / (max - min)) * 100}%` }} className="mt-1" /></label>;
  return (
    <section className="relative isolate -mx-4 overflow-hidden px-4 py-12 md:mx-0 md:rounded-[28px] md:px-12 md:py-14"><img src="/photos/crowd.webp" alt="" className="absolute inset-0 -z-20 size-full object-cover" onError={ev => { ev.currentTarget.style.display = 'none'; }} /><i className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/.93)_30%,rgb(0_0_0/.72))]" />
      <div className="grid gap-x-16 gap-y-10 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div><h2 className="big mb-8 text-[34px] md:text-[40px]">With more creators</h2><div className="space-y-6">{row('Creators', a, setA, 100, 5000, 50)}{row('Followers of each one', b, setB, 5000, 200000, 5000)}{row('Videos a month, each one', c, setC, 4, 60, 1)}</div></div>
        <div className="flex flex-col justify-center"><p className="text-[18px] font-medium">People reached in a month</p><Count n={m.people} f={big} className="big mt-1 block text-[clamp(5rem,11vw,10.5rem)] leading-[.92] text-a" /><dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">{([['Views a month', big(m.views)], ['Views by 7 July 2027', big(m.views * LEFT)], ...(now >= 1000 ? [['Against the last 30 days', `${(m.views / now).toFixed(1)}×`]] : [])] as [string, string][]).map(([k, v]) => <div key={k}><dd className="big whitespace-nowrap text-[30px] md:text-[36px]">{v}</dd><dt className="mt-1 text-[15px] text-soft">{k}</dt></div>)}</dl></div>
      </div>
    </section>
  );
}

/* ---------- from a view to a ticket ---------- */
export function Path({ p }: { p: { views: number; visits: number; shop: number; basket: number; orders: number; tickets: number } }) {
  const s: [string, number, string][] = [['Views', p.views, ''], ['Visits', p.visits, `${((p.visits / Math.max(1, p.views)) * 1000).toFixed(1)} of 1,000`], ['Opened the shop', p.shop, `${((p.shop / Math.max(1, p.visits)) * 100).toFixed(0)} of 100`], ['Ticket in the basket', p.basket, `${((p.basket / Math.max(1, p.shop)) * 100).toFixed(0)} of 100`], ['Orders', p.orders, `${((p.orders / Math.max(1, p.basket)) * 100).toFixed(0)} of 100`], ['Tickets', p.tickets, `${(p.tickets / Math.max(1, p.orders)).toFixed(1)} an order`]], lg = (v: number) => Math.max(5, (Math.log10(Math.max(1, v)) / Math.log10(Math.max(10, p.views))) * 100);
  return <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 xl:grid-cols-6">{s.map(([k, v, r], i) => <div key={k} className="flex flex-col"><div className="flex h-[92px] items-end"><i className="block w-full rounded-t-[10px]" style={{ height: `${lg(v)}%`, background: i === s.length - 1 ? 'var(--a)' : `linear-gradient(rgb(255 255 255 / ${0.3 - i * 0.035}), rgb(255 255 255 / .05))` }} /></div><b className="big mt-4 text-[30px]">{i ? n0(v) : big(v)}</b><span className="mt-1 text-[15px] text-soft">{k}</span><span className="tab mt-0.5 h-5 text-[14px] text-dim">{r}</span></div>)}</div>;
}
export const Arrow = ({ x }: { x: number }) => (x > 0 ? <span className={`inline-flex items-center gap-1 text-[14px] font-semibold ${x >= 1 ? 'text-[#6ff0a8]' : 'text-[#ff9c9c]'}`}><Icon n="up" s={14} className={x >= 1 ? '' : 'rotate-180'} />{x >= 2 ? `${x.toFixed(1)}×` : `${x >= 1 ? '+' : '-'}${Math.abs((x - 1) * 100).toFixed(0)}%`}</span> : null);
export const series = (days: Day[], k: Key) => days.map(d => ({ at: d.at, v: d[k][0] + d[k][1] }));
