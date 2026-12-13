'use client';
// What the programme brings, what it costs, what stays. So far from the ledger, next season from eight sliders.
import { useEffect, useState } from 'react';
import { WORLDS } from '@/lib/brand';
import { COUNTRIES } from '@/lib/geo';
import { short } from '@/lib/i18n';
import { big, peopleOf } from '@/lib/reach';
import { PLANS, season, type Costs, type Dials, type Line, type Plan, type Sums } from '@/lib/plan';
import { Count, Flag, Icon, act } from '@/components/ui';
import { Sources } from './sources';
import { Err, Head, Seg, Sheet, Swatch, Wait, eur0, eur2, n0, toast, useHq, usePart } from './bits';

const SHADE: Record<string, string> = { share: '#ffffff', fees: '#dde3ea', bonus: '#b9c3ce', ideas: '#c9d2dc', songs: '#aab5c2', people: '#8e9aa8', gifts: '#76828f', invites: '#626d79', soft: '#424b55' };
/** One ticket. The stub is what the programme costs, the rest stays with the festival. */
function Ticket({ x }: { x: Sums }) {
  const price = x.tickets ? x.sales / x.tickets : 0, cost = x.perTicket, part = price ? Math.min(0.9, cost / price) : 0, lines = x.lines.filter(l => l.eur > 0);
  return (
    <div>
      <div className="flex h-[168px] items-stretch md:h-[210px]" role="img" aria-label={`Of a ticket of ${eur0(price)}, ${eur2(cost)} pays for the programme`}>
        <div className="relative flex min-w-0 flex-col justify-between overflow-hidden rounded-l-[22px] bg-a px-5 py-4 text-on md:px-8 md:py-6" style={{ flex: 1 - part }}><span className="text-[16px] font-semibold md:text-[18px]">One ticket, {eur0(price)}</span><span><b className="big block text-[58px] leading-[.9] md:text-[92px]">{eur0(price - cost)}</b><span className="text-[15px] font-semibold md:text-[17px]">stays with the festival</span></span></div>
        <div className="ml-[7px] flex min-w-[26px] origin-bottom-left rotate-[2deg] flex-col overflow-hidden rounded-r-[22px]" style={{ flex: part }}>{lines.map(l => <i key={l.id} title={`${l.name} ${eur2(l.eur / Math.max(1, x.tickets))}`} className="block min-h-[3px]" style={{ flex: l.eur, background: SHADE[l.id] ?? '#515b66' }} />)}</div>
      </div>
      <p className="mt-4 text-right text-[16px]"><b className="tab text-[22px] font-semibold">{eur2(cost)}</b> <span className="text-soft">runs the programme</span></p>
    </div>
  );
}
const Lines = ({ x }: { x: Sums }) => <div className="rows">{x.lines.filter(l => l.eur > 0).sort((a, b) => b.eur - a.eur).map((l: Line) => <div key={l.id} className="flex items-center gap-4 py-3"><i className="size-[12px] shrink-0 rounded-[4px]" style={{ background: SHADE[l.id] ?? '#515b66' }} /><span className="min-w-0 flex-1"><b className="block text-[16px] font-medium">{l.name}</b><span className="block text-[14px] text-dim">{l.how}</span></span><span className="text-right"><b className="tab block text-[17px] font-semibold">{eur0(l.eur)}</b><span className="tab text-[14px] text-dim">{eur2(l.eur / Math.max(1, x.tickets))} a ticket</span></span></div>)}</div>;
/** From a view to a sale: the number at every stage, the rate between two stages. */
function Flow({ x }: { x: Sums }) {
  const s: [string, string, string][] = [[short(x.views), 'views', `${((x.clicks / Math.max(1, x.views)) * 1000).toFixed(1)} of 1,000 tap`], [n0(x.clicks), 'taps', `${((x.tickets / Math.max(1, x.clicks)) * 100).toFixed(1)} of 100 buy`], [n0(x.tickets), 'tickets', `${eur0(x.tickets ? x.sales / x.tickets : 0)} each`], [eur0(x.sales), 'sales', '']];
  return <div className="grid gap-y-1 xl:grid-cols-[auto_1fr_auto_1fr_auto_1fr_auto] xl:items-end xl:gap-x-5">{s.map(([v, k, r]) => [<div key={k}><b className="big block text-[40px] leading-none xl:text-[50px]">{v}</b><span className="mt-1.5 block text-[15px] text-soft">{k}</span></div>, r && <div key={k + 'r'} className="flex items-center gap-3 py-1.5 text-[15px] font-medium text-a xl:block xl:pb-[34px] xl:text-center"><Icon n="down" s={16} className="xl:hidden" />{r}<i className="mt-2 hidden h-[2px] bg-[linear-gradient(90deg,rgb(var(--aglow)/.12),var(--a))] xl:block" /></div>])}</div>;
}
const Title = ({ children }: { children: React.ReactNode }) => <h2 className="big mb-6 mt-16 text-[32px]">{children}</h2>;
const Two = ({ a, b }: { a: number; b: number }) => <span className="block space-y-[3px]">{([[a, '#5b626d'], [b, 'var(--a)']] as [number, string][]).map(([v, c], i) => <span key={i} className="flex items-center gap-2.5"><i className="h-[9px] rounded-r-[4px]" style={{ width: `${Math.max(0.6, v * 82)}%`, background: c }} /><span className="tab text-[13px] text-soft">{v > 0 && v < 0.01 ? '<1' : (v * 100).toFixed(0)}%</span></span>)}</span>;

export function Numbers() {
  const { data: d, error, reload } = usePart('numbers', '', 8000), { real } = useHq(), [tab, setTab] = useState<'now' | 'plan'>('now'), [edit, setEdit] = useState(false);
  useEffect(() => { if (new URLSearchParams(location.search).has('next')) setTab('plan'); }, []);
  if (!d) return <><Head title="Numbers" /><Err text={error} /><Wait h={640} /></>;
  const x: Sums = d.sheet, sum = (f: (l: any) => number, from = 0) => d.levels.slice(from).reduce((a: number, l: any) => a + f(l), 0), people = sum(l => l.now), top = sum(l => l.part, 1), few = people ? sum(l => l.now, 1) / people : 0;
  return (
    <>
      <Head title="Numbers"><Seg label="Which numbers" value={tab} set={setTab} items={[['now', 'So far'], ['plan', 'Next season']]} /><button type="button" className="btn ghost s" onClick={() => setEdit(true)}><Icon n="gear" s={16} />Costs</button></Head>
      {tab === 'plan' ? <Planner costs={d.costs} /> : <>
        <dl className="mb-10 grid grid-cols-2 gap-x-8 gap-y-6 xl:grid-cols-4">{([['Sold', x.sales, eur0], ['The programme cost', x.cost, eur0], ['Left', x.left, eur0], ['Back for every €1 spent', x.cost ? x.sales / x.cost : 0, (n: number) => `€${n.toFixed(1)}`]] as [string, number, (n: number) => string][]).map(([k, v, f], i) => <div key={k}><dd className={`big text-[42px] leading-none md:text-[50px] xl:text-[58px] ${i === 2 ? 'text-a' : ''}`}>{i === 3 ? f(v) : <Count n={v} f={f} />}</dd><dt className="mt-2 text-[15px] text-soft">{k}</dt></div>)}</dl>
        {x.tickets > 0 && <div className="grid gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]"><div><Ticket x={x} /><p className="mt-4 text-[14px] text-dim">Before VAT, artists and production.</p></div><Lines x={x} /></div>}

        <Title>From a view to a sale</Title><Flow x={x} />

        <Title>Growth by level</Title>
        {top > 0 && <p className="-mt-3 mb-6 text-[18px]">{(few * 100).toFixed(0)} of 100 creators are above level 1. They sell {(top * 100).toFixed(0)} of 100 tickets.</p>}
        <div className="overflow-x-auto"><table className="table min-w-[860px]">
          <thead><tr><th>Level</th><th className="!text-right">7 days ago</th><th className="!text-right">Now</th><th className="!text-right">Moved up</th><th className="w-[34%]"><span className="flex gap-5"><span className="flex items-center gap-2"><i className="size-[10px] rounded-[3px] bg-[#5b626d]" />Creators</span><span className="flex items-center gap-2"><i className="size-[10px] rounded-[3px] bg-a" />Tickets</span></span></th><th className="!text-right">Earned</th><th className="!text-right">Gifts cost</th></tr></thead>
          <tbody>{d.levels.map((l: any) => <tr key={l.n}><td><span className="flex items-center gap-3 text-[16px] font-medium"><Swatch n={l.n} s={20} />{l.name}</span></td><td className="tab text-right text-soft">{n0(l.before)}</td><td className="tab text-right text-[17px] font-semibold">{n0(l.now)}</td><td className="tab text-right">{l.up ? <span className="text-[#6ff0a8]">+{l.up}</span> : <span className="text-dim">0</span>}</td><td><Two a={l.now / Math.max(1, people)} b={l.part} /></td><td className="tab text-right">{eur0(l.earned)}</td><td className="tab text-right">{eur0(l.gifts)}</td></tr>)}</tbody>
        </table></div>

        <Title>By brand</Title>
        <div className="grid gap-8 md:grid-cols-3">{[...d.worlds.map((w: any) => ({ w: w.w, into: w.sales, left: w.left, note: `${n0(w.tickets)} tickets` })), { w: 'gr', into: d.label.into, left: d.label.left, note: 'Streams, shows, ticket share' }].map((b: any) => <div key={b.w} data-world={b.w} className="border-t-[3px] border-a pt-4"><h3 className="text-[18px] font-semibold">{WORLDS[b.w as 'bp']}</h3><p className="text-[14.500px] text-soft">{b.note}</p><dl className="mt-4 space-y-1.5 text-[16px]">{([['In', b.into], ['Out', b.into - b.left], ['Left', b.left]] as [string, number][]).map(([k, v], i) => <div key={k} className="flex items-baseline justify-between"><dt className="text-soft">{k}</dt><dd className={`tab ${i === 2 ? 'big text-[30px] text-a' : 'font-semibold'}`}>{eur0(v)}</dd></div>)}</dl></div>)}</div>

        <Title>By country</Title>
        {!d.countries.length ? <p className="text-[16px] text-soft">No country yet.</p> : <div className="overflow-x-auto"><table className="table min-w-[780px]">
          <thead><tr><th>Country</th><th className="!text-right">Creators</th><th className="!text-right">Views</th><th className="!text-right">Taps of 1,000 views</th><th className="!text-right">Tickets of 100 taps</th><th className="!text-right">Tickets</th><th className="!text-right">Sales</th><th className="!text-right">Creators got</th></tr></thead>
          <tbody>{d.countries.map((c: any) => <tr key={c.cc}><td><span className="flex items-center gap-3 text-[16px] font-medium"><Flag cc={c.cc} w={22} />{COUNTRIES[c.cc]?.name ?? c.cc}</span></td><td className="tab text-right">{n0(c.creators)}</td><td className="tab text-right">{short(c.views)}</td><td className="tab text-right">{((c.clicks / Math.max(1, c.views)) * 1000).toFixed(1)}</td><td className="tab text-right">{((c.tickets / Math.max(1, c.clicks)) * 100).toFixed(1)}</td><td className="tab text-right font-semibold">{n0(c.tickets)}</td><td className="tab text-right font-semibold">{eur0(c.eur)}</td><td className="tab text-right">{eur0(c.earned)}</td></tr>)}</tbody>
        </table></div>}
        <Title>Where the numbers come from</Title><Sources after={reload} />
        {real && !x.tickets && <p className="mt-6 text-[15px] text-soft">No real ticket yet. Turn the sample data on to see a full page.</p>}
      </>}
      <CostBox open={edit} costs={d.costs} close={() => { setEdit(false); reload(); }} />
    </>
  );
}

const DIAL: { k: keyof Dials; name: string; min: number; max: number; step: number; f: (n: number) => string }[] = [
  { k: 'joined', name: 'People who sign up', min: 1000, max: 50000, step: 1000, f: n0 },
  { k: 'post', name: 'Of 100, how many post', min: 5, max: 70, step: 1, f: n0 },
  { k: 'views', name: 'Views for each one who posts', min: 1000, max: 80000, step: 1000, f: n0 },
  { k: 'taps', name: 'Of 1,000 views, how many tap', min: 1, max: 15, step: 0.1, f: n => n.toFixed(1) },
  { k: 'buys', name: 'Of 100 taps, how many buy', min: 0.2, max: 5, step: 0.05, f: n => n.toFixed(2) },
  { k: 'pct', name: 'Creators’ share of a ticket', min: 5, max: 15, step: 0.5, f: n => `${n}%` },
  { k: 'big', name: 'Big creators with a fixed fee', min: 0, max: 200, step: 5, f: n0 },
  { k: 'anyway', name: 'Of 100 tickets, sold without us too', min: 0, max: 90, step: 5, f: n0 },
];
function Planner({ costs }: { costs: Costs }) {
  const [d, set] = useState<Dials>(PLANS.middle), x = season(d, costs), same = (Object.keys(PLANS) as Plan[]).find(k => JSON.stringify(PLANS[k]) === JSON.stringify(d));
  return (
    <div className="grid gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div><Seg label="Case" value={(same ?? '') as Plan} set={k => set(PLANS[k])} items={[['low', 'Low'], ['middle', 'Middle'], ['high', 'High']]} className="mb-8" /><div className="space-y-6">{DIAL.map(s => <label key={s.k} className="block"><span className="flex items-baseline justify-between gap-4 text-[16px] text-soft">{s.name}<b className="tab text-[22px] font-semibold text-text">{s.f(d[s.k])}</b></span><input type="range" min={s.min} max={s.max} step={s.step} value={d[s.k]} onChange={ev => set({ ...d, [s.k]: +ev.target.value })} style={{ ['--v' as string]: `${((d[s.k] - s.min) / (s.max - s.min)) * 100}%` }} className="mt-1.5" /></label>)}</div></div>
      <div className="min-w-0">
        <p className="big text-[clamp(3.4rem,7vw,6.4rem)] leading-[.92] text-a">€{x.back.toFixed(1)} back</p><p className="mt-2 text-[21px] font-semibold">for every €1 the programme costs</p>
        <p className="mb-10 mt-3 max-w-[46rem] text-[16.5px] leading-relaxed text-soft">€{x.backNew.toFixed(1)} if we count only the tickets that would not have been sold without us. {eur0(x.first)} is paid before the first ticket, and {n0(x.cover)} tickets bring it back. Everything else is paid after a sale.</p>
        <dl className="mb-10 grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3">{[['People reached', big(peopleOf(x.views))], ['Views', short(x.views)], ['Tickets', n0(x.tickets)], ['Sales', eur0(x.sales)], ['The programme costs', eur0(x.cost)], ['Left', eur0(x.left)]].map(([k, v], i) => <div key={k}><dd className={`big text-[34px] leading-none md:text-[46px] xl:text-[40px] 2xl:text-[50px] ${i === 5 ? 'text-a' : ''}`}>{v}</dd><dt className="mt-2 text-[15px] text-soft">{k}</dt></div>)}</dl>
        {x.tickets > 0 && <Ticket x={x} />}<div className="mt-6"><Lines x={x} /></div><p className="mt-5 text-[14px] text-dim">Our estimate. Before VAT, artists and production.</p>
      </div>
    </div>
  );
}
const COST: [keyof Costs, string, string][] = [['price', 'Average ticket', '€'], ['people', 'One person, a month', '€'], ['soft', 'Software, a month', '€'], ['months', 'Months of work', ''], ['fee', 'Fixed fee, one big creator', '€'], ['gift2', 'Gifts at level 2', '€'], ['gift3', 'Gifts at level 3', '€'], ['gift4', 'Gifts at level 4', '€'], ['gift5', 'Gifts at level 5', '€']];
function CostBox({ open, costs, close }: { open: boolean; costs: Costs; close: () => void }) {
  const [v, setV] = useState<Record<string, string>>({});
  const save = async (ev: React.FormEvent) => { ev.preventDefault(); const r = await act('costs', { costs: { ...costs, ...Object.fromEntries(Object.entries(v).map(([k, x]) => [k, +x])) } }); if (r.error) return toast(r.error, true); toast('Saved. Every margin is counted again.'); setV({}); close(); };
  return <Sheet open={open} onClose={close} label="Costs" w={540}><form className="p-7" onSubmit={save}><h2 className="big mb-5 text-[32px]">Costs</h2><div className="rows">{COST.map(([k, n, u]) => <label key={k} className="flex items-center justify-between gap-5 py-2 text-[16px]">{n}<span className="flex items-center gap-2"><input className="field s !w-[112px] text-right" inputMode="decimal" value={v[k] ?? String(costs[k])} onChange={ev => setV({ ...v, [k]: ev.target.value.replace(',', '.') })} /><i className="w-4 not-italic text-soft">{u}</i></span></label>)}</div><button className="btn mt-6 w-full">Save</button></form></Sheet>;
}
