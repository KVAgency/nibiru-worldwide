'use client';
import { useEffect, useState } from 'react';
import { Count, Face, Flag, Icon, act, ago } from '@/components/ui';
import { PLANS, collabText, type Answer, type Plan } from '@/lib/collab';
import { photo } from '@/lib/media';
import { short } from '@/lib/i18n';
import { Disc, TONE } from './content';
import { Err, Head, Score, Wait, n0, toast, useHq, usePart } from './bits';

type Pick = { code: string; name: string; cc: string; city: string; niche: string; median: number; score: number; why: string };
type Run = { id: string; title: string; artist: string; song: string; plan: Plan; eur: number; at: number; people: { code: string; name: string; cc: string; city: string; a: Answer; views: number }[]; asked: number; yes: number; posted: number; no: number; views: number };
const PAY: Record<Plan, number> = { duet: 60, stage: 150, first: 40 };

/** An artist, a plan, and the creators who carry the song in every open country. */
export function Artists() {
  const { person, pulse } = useHq(), [song, setSong] = useState('midnight'), [plan, setPlan] = useState<Plan>('duet'), [n, setN] = useState(12), [eur, setEur] = useState(60), [off, setOff] = useState<string[]>([]), [busy, setBusy] = useState(false), { data: d, error, reload } = usePart<{ now: number; songs: any[]; on: string; list: Pick[]; runs: Run[] }>('artists', `&song=${song}`, 2500);
  useEffect(() => setOff([]), [song]);
  if (!d) return <><Head title="Artists" /><Err text={error} /><Wait h={700} /></>;
  const on = d.songs.find(x => x.id === song) ?? d.songs[0], list = d.on === song ? d.list.filter(x => !off.includes(x.code)).slice(0, n) : [], lands = [...new Set(list.map(x => x.cc))], reach = list.reduce((a, x) => a + x.median, 0);
  const send = async () => { setBusy(true); const r = await act('collab', { song, plan, eur, codes: list.map(x => x.code) }); setBusy(false); if (r.error) return toast(r.error, true); toast(`${r.n} creators got the question in their language`); pulse(); await reload(); scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); };
  return (
    <>
      <Head title="Artists" /><Err text={error} />
      <div className="noscroll -mx-4 flex gap-4 overflow-x-auto px-4 py-1.5 md:-mx-1.5 md:grid md:grid-cols-2 md:px-1.5 xl:grid-cols-4">{d.songs.map(x => <button key={x.id} type="button" aria-pressed={x.id === song} onClick={() => setSong(x.id)} className="group relative isolate flex aspect-[4/5] w-[230px] shrink-0 flex-col justify-end overflow-hidden rounded-[24px] p-5 text-left opacity-60 transition hover:opacity-90 aria-pressed:opacity-100 aria-pressed:shadow-[0_0_0_2px_#000,0_0_0_4.500px_var(--a)] md:w-auto"><img src={photo(TONE[x.id]?.[2] ?? 'galmoon')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10" style={{ background: `linear-gradient(180deg, ${TONE[x.id]?.[1]}55, rgb(0 0 0/.25) 35%, rgb(0 0 0/.92))` }} /><Disc id={x.id} className="!absolute right-4 top-4 !w-[86px] shadow-2xl" /><b className="big text-[34px]">{x.artist}</b><span className="mt-1.5 text-[16px] font-medium">{x.title}</span><span className="mt-2.5 flex min-h-5 flex-wrap items-center gap-1.5 text-[14px] text-white/80">{x.cc ? x.cc.map((k: string) => <Flag key={k} cc={k} w={19} />) : 'All of Europe'}</span><span className="mt-2.5 text-[14px] text-white/80"><b className="tab text-[17px] text-white">{n0(x.fit)}</b> creators with the right style</span></button>)}</div>

      <div className="mt-10 grid grid-cols-1 gap-x-14 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-8">
          <section><h2 className="mb-3 text-[18px] font-semibold">What do they do together?</h2><div className="space-y-2.5">{PLANS.map(p => { const w = collabText('en', p, on); return <button key={p} type="button" aria-pressed={p === plan} onClick={() => { setPlan(p); setEur(PAY[p]); }} className="flex w-full items-center gap-4 rounded-[20px] bg-white/[.04] p-4 text-left transition hover:bg-white/[.07] aria-pressed:bg-white/[.09] aria-pressed:shadow-[inset_0_0_0_1.500px_var(--a)]"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/[.08]"><Icon n={{ duet: 'play', stage: 'star', first: 'music' }[p]} s={p === 'duet' ? 15 : 20} /></span><span><b className="block text-[16.500px] font-semibold">{w.title}</b><span className="mt-0.5 block text-[14.500px] leading-snug text-soft">{w.text}</span></span></button>; })}</div></section>
          <section className="grid grid-cols-2 gap-8"><label className="block"><span className="flex items-baseline justify-between text-[15px] text-soft">Creators<b className="tab text-[26px] font-semibold text-text">{n}</b></span><input type="range" min={3} max={40} value={n} onChange={x => setN(+x.target.value)} className="mt-2 w-full accent-[var(--a)]" /></label><label className="block"><span className="flex items-baseline justify-between text-[15px] text-soft">For each one<b className="tab text-[26px] font-semibold text-text">€{eur}</b></span><input type="range" min={0} max={300} step={10} value={eur} onChange={x => setEur(+x.target.value)} className="mt-2 w-full accent-[var(--a)]" /></label></section>
          <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-edge pt-6">{[['Countries', String(lands.length)], ['Views on a normal day', short(reach)], ['Budget', `€${n0(list.length * eur)}`]].map(([k, v]) => <div key={k}><dd className="tab text-[25px] font-semibold">{v}</dd><dt className="text-[14px] text-soft">{k}</dt></div>)}</dl>
          <button type="button" className="btn w-full !min-h-[60px] !text-[18px]" disabled={busy || !list.length} onClick={send}>Ask {list.length} creators</button>
        </div>
        <section className="min-w-0"><h2 className="mb-1 text-[18px] font-semibold">The best {list.length} for {on.title}</h2>
          <div className="rows max-h-[640px] overflow-y-auto pr-1">{list.map(x => <div key={x.code} className="group flex items-center gap-4 py-3"><button type="button" onClick={() => person(x.code)} className="flex min-w-0 flex-1 items-center gap-4 text-left"><Face name={x.name} s={44} /><span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-semibold">{x.name}</b><span className="flex items-center gap-2 truncate text-[14px] text-soft"><Flag cc={x.cc} w={17} />{x.city}, {x.why}</span></span></button><Score v={x.score} s={40} /><button type="button" aria-label={`Take ${x.name} off the list`} onClick={() => setOff([...off, x.code])} className="grid size-9 place-items-center rounded-full text-dim hover:bg-white/10 hover:text-white"><Icon n="x" s={16} /></button></div>)}</div></section>
      </div>

      {d.runs.length > 0 && <section className="mt-16"><h2 className="big mb-6 text-[34px]">Running</h2><div className="space-y-5">{d.runs.map(x => <RunCard key={x.id} x={x} now={d.now} person={person} />)}</div></section>}
    </>
  );
}
const RING: Record<Answer, string> = { waiting: 'opacity-45', yes: 'shadow-[0_0_0_2px_#000,0_0_0_4px_var(--a)]', posted: 'shadow-[0_0_0_2px_#000,0_0_0_4px_#14ff2c,0_0_24px_2px_rgb(20_255_44/.45)]', no: 'opacity-20 grayscale' }, SAY: Record<Answer, string> = { waiting: 'has not answered yet', yes: 'said yes', posted: 'posted the video', no: 'said no' };
function RunCard({ x, now, person }: { x: Run; now: number; person: (c: string) => void }) {
  return (
    <article className="panel p-5 md:p-7"><div className="flex flex-wrap items-center gap-x-6 gap-y-4"><Disc id={x.song} className="!w-[84px] shrink-0" /><div className="min-w-0 flex-1"><h3 className="text-[21px] font-semibold tracking-tight">{x.artist}, {x.title}</h3><p className="text-[15px] text-soft">{collabText('en', x.plan, x).title}, €{x.eur} each, {ago(x.at, now)}</p></div>
      <dl className="flex flex-wrap gap-x-9 gap-y-3">{([['Asked', x.asked, (v: number) => n0(v)], ['Said yes', x.yes, (v: number) => n0(v)], ['Posted', x.posted, (v: number) => n0(v)], ['Views', x.views, (v: number) => short(v)]] as [string, number, (v: number) => string][]).map(([k, v, f]) => <div key={k}><dd className="tab text-[26px] font-semibold"><Count n={v} f={f} /></dd><dt className="text-[14px] text-soft">{k}</dt></div>)}</dl></div>
      <div className="mt-6 flex flex-wrap gap-3.5">{x.people.map(p => <button key={p.code} type="button" onClick={() => person(p.code)} title={`${p.name}, ${p.city}: ${SAY[p.a]}`} aria-label={`${p.name}: ${SAY[p.a]}`} className="relative"><span className={`block rounded-full transition-all duration-500 ${RING[p.a]}`}><Face name={p.name} s={46} /></span><span className="absolute -bottom-1 -right-1"><Flag cc={p.cc} w={19} /></span></button>)}</div>
    </article>
  );
}
