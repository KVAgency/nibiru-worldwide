'use client';
// Winners: videos that sell better than the country's average. One button gives the idea to other creators, each in their own language.
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Count, Face, Film, Flag, Icon, act } from '@/components/ui';
import { COUNTRIES, countryName } from '@/lib/geo';
import { IDEA, eventById } from '@/lib/brand';
import { recText, type Tongue } from '@/lib/lines';
import { GRADE_NAME, type Grade } from '@/lib/names';
import { cover, mediaFor, photo, type Media } from '@/lib/media';
import type { Fit, Version } from '@/lib/recs';
import { short } from '@/lib/i18n';
import { gradeTone } from './creators';
import { Empty, Err, Head, Plat, Range, Seg, Sheet, Wait, askAI, eur0, n0, pct1, toast, useHq, usePart } from './bits';

type V = { id: string; code: string; name: string; cc: string; city: string; format: string; hook: string; platform: string; ev: string; views: number; clicks: number; tickets: number; eur: number; media: Media; demo: boolean; rate: number; low: number; high: number; avg: number; grade: Grade; times: number; why: { sell: string; hook: string; next: string[] }; rec?: string | null };
type Now = { id: string; video: string; code: string; name: string; cc: string; hook: string; media: Media; at: number; p: number; done: boolean; asked: number; filmed: number; views: number; clicks: number; tickets: number; eur: number; idea: number; langs: number; countries: number };
/** The real footage behind a video, or its photo with a slow zoom. */
export const Moving = ({ m, className = '' }: { m: Media; className?: string }) => (m.v ? <Film src={m.v} className={className} /> : <img src={photo(m.p)} alt="" className={`zoom object-cover ${className}`} />);
const bulgar = (l: string, t: string) => (['bg', 'uk', 'sr', 'el'].includes(l) && /[Ͱ-ӿ]/.test(t) ? 'bg' : l);

export function Winners() {
  const q = useSearchParams(), id = q.get('v');
  return id ? <Studio key={id} id={id} /> : <List />;
}
function List() {
  const { go } = useHq(), [grade, setGrade] = useState<Grade>('winner'), [cc, setCc] = useState(''), [by, setBy] = useState('gain'), [n, setN] = useState(20), [how, setHow] = useState(false), { data: d, error } = usePart('winners', `&grade=${grade}&cc=${cc}&by=${by}&n=${n}`, 5000);
  return (
    <>
      <Head title="Winners"><button type="button" className="btn ghost s" onClick={() => setHow(true)}>How a video wins</button></Head>
      <Err text={error} />
      {!d ? <Wait h={700} /> : <>
        {d.recs.length > 0 && <section aria-label="Recommended now" className="mb-11"><h2 className="mb-3 text-[19px] font-semibold">Other creators film these now</h2><div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">{d.recs.map((r: Now) => <button key={r.id} type="button" onClick={() => go('winners?v=' + r.video)} className="panel flex min-w-0 items-center gap-4 p-3 pr-6 text-left transition-colors hover:bg-raised"><img src={cover(r.media, true)} alt="" className="h-[104px] w-[68px] rounded-xl object-cover" /><span className="min-w-0 flex-1"><b className="line-clamp-2 text-[16px] font-semibold leading-tight">{r.hook}</b><span className="mt-1 block text-[14px] text-soft">{r.name}</span><span className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-white/10"><i className="block h-full rounded-full bg-a transition-[width] duration-1000" style={{ width: `${(r.filmed / Math.max(1, r.asked)) * 100}%` }} /></span><span className="mt-1.5 block text-[13.5px] text-soft">{r.filmed} of {r.asked} filmed it</span></span><span className="text-right"><b className="big block text-[30px] leading-none text-a">{short(r.views)}</b><span className="mt-0.5 block text-[13px] text-soft">views</span><b className="big mt-2.5 block text-[22px] leading-none">{n0(r.tickets)}</b><span className="mt-0.5 block text-[13px] text-soft">tickets</span></span></button>)}</div></section>}
        <div className="mb-5 flex flex-wrap items-center gap-2.5"><Seg label="Result" value={grade} set={g => { setGrade(g); setN(20); }} items={(['winner', 'rising', 'steady', 'weak', 'new'] as Grade[]).map(g => [g, GRADE_NAME[g], n0(d.n[g] ?? 0)])} /><select aria-label="Country" value={cc} onChange={ev => setCc(ev.target.value)} className="pick h-11 rounded-full bg-white/[.06] pl-4 text-[14.5px] md:ml-auto"><option value="">Every country</option>{d.places.map((k: string) => <option key={k} value={k}>{countryName(k)}</option>)}</select><select aria-label="Sort" value={by} onChange={ev => setBy(ev.target.value)} className="pick h-11 rounded-full bg-white/[.06] pl-4 text-[14.5px]"><option value="gain">Best first</option><option value="views">Most views</option><option value="tickets">Most tickets</option><option value="rate">Best odds</option></select></div>
        {!d.list.length ? <Empty icon="trophy" title="No videos here yet"><p>A video needs at least 40 clicks before it can win.</p></Empty> : <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">{d.list.map((v: V) => <Card key={v.id} v={v} onOpen={() => go('winners?v=' + v.id)} />)}</div>}
        {d.shown > d.list.length && <div className="mt-9 text-center"><button type="button" className="btn ghost s" onClick={() => setN(n + 20)}>Show more</button></div>}
      </>}
      <Sheet open={how} onClose={() => setHow(false)} label="How a video wins" w={620}><div className="p-7 md:p-9"><h2 className="big text-[34px]">How a video wins</h2><div className="mt-6 space-y-5 text-[16px] leading-relaxed text-[#d4d7dc]"><p>Every video has its own link, so every ticket is counted for the video that sold it.</p><div className="rounded-2xl bg-white/[.04] p-5"><Range low={0.034} high={0.071} rate={0.05} avg={0.022} max={0.09} /><p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[14px] text-soft"><span>Dot: this video</span><span>Bar: where the true number can be</span><span>Dashed line: average of the country</span></p></div><p><b className="text-white">Winner:</b> even the low end of the bar beats the average. Luck is ruled out with 90% certainty.</p><p><b className="text-white">Rising:</b> the dot is above the average, the low end is not there yet.</p><p><b className="text-white">Weak:</b> even the high end is under the average.</p></div><button type="button" className="btn white mt-7" onClick={() => setHow(false)}>Got it</button></div></Sheet>
    </>
  );
}
function Card({ v, onOpen }: { v: V; onOpen: () => void }) {
  const [on, setOn] = useState(false);
  return (
    <button type="button" onClick={onOpen} onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)} className="group text-left">
      <span className="relative block aspect-[9/14] overflow-hidden rounded-[20px] bg-raised"><img src={cover(v.media, true)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />{on && v.media.v && <Film src={v.media.v} className="absolute inset-0 size-full" />}<i className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/45" />
        <span className={`absolute left-3.5 top-3.5 rounded-full px-3 py-0.5 text-[16px] font-bold ${v.grade === 'winner' ? 'bg-a text-on' : 'bg-black/60 text-white backdrop-blur'}`}>{v.times.toFixed(1)}×</span><Plat p={v.platform} s={18} className="absolute right-4 top-[18px]" />
        <span className="absolute inset-x-4 bottom-4"><b className="big line-clamp-3 text-[23px] !leading-[1.04]">{v.hook}</b></span></span>
      <span className="mt-3 flex items-center gap-2.5"><Flag cc={v.cc} /><b className="min-w-0 flex-1 truncate text-[15px] font-semibold">{v.name}</b>{v.rec && <span className="tag good">Recommended</span>}</span>
      <span className="tab mt-1 block text-[14px] text-soft">{v.views ? `${short(v.views)} views` : `${n0(v.clicks)} clicks`}, {n0(v.tickets)} tickets</span><span className="mt-1 block"><Range low={v.low} high={v.high} rate={v.rate} avg={v.avg} max={Math.max(0.09, v.high * 1.1)} /></span>
    </button>
  );
}

/* ---------- one winner: why it won, who films it next ---------- */
function Studio({ id }: { id: string }) {
  const { go, person, pulse, world } = useHq(), { data: d, error, reload } = usePart<{ now: number; v: V; fits: Fit[]; ai: boolean; recs: (Now & { versions: Version[] })[] }>('video', `&id=${id}`, 2500), v = d?.v;
  const [n, setN] = useState(48), [skip, setSkip] = useState<string[]>([]), [busy, setBusy] = useState(false), [more, setMore] = useState(false), [see, setSee] = useState<{ lang: Tongue; line: string; name: string } | null>(null);
  const list = useMemo(() => (d?.fits ?? []).filter(f => !skip.includes(f.code)).slice(0, n), [d?.fits, skip, n]), run = d?.recs[0], ask = !run || more;
  const langs = new Set(list.map(f => f.lang)).size, lands = new Set(list.map(f => f.cc)).size;
  const [tick, setTick] = useState(0), [pen, setPen] = useState(false);
  useEffect(() => { if (!ask || see || list.length < 2) return; const i = setInterval(() => setTick(x => x + 1), 2200); return () => clearInterval(i); }, [ask, see, list.length]);
  if (!v || !d) return <><Err text={error} /><Wait h={760} /></>;
  const ev = eventById(v.ev), first = v.name.split(' ')[0], turn = ask && !see && tick ? list[(tick * 5) % Math.max(1, list.length)] : undefined, show = see ?? turn ?? { lang: 'en' as Tongue, line: v.hook, name: v.name }, w = recText(show.lang), top = Math.max(60, Math.min(96, d.fits.length - skip.length));
  const write = async () => { setPen(true); const r = await askAI({ kind: 'lines', id: v.id }); setPen(false); if (r.error) return toast(r.error, true); toast('Claude wrote new first lines in 17 languages'); reload(); };
  const send = async () => { setBusy(true); const r = await act('recommend', { id: v.id, n: list.length, skip }); setBusy(false); if (r.error) return toast(r.error, true); toast(`${r.n} creators have it in their app`); setMore(false); setSee(null); setSkip([]); await reload(); pulse(); };
  return (
    <div data-world={world || ev.world}>
      <button type="button" onClick={() => go('winners')} className="mb-5 inline-flex min-h-10 items-center gap-2 text-[15px] font-medium text-soft hover:text-white"><Icon n="right" s={16} className="rotate-180" />Winners</button>
      <Err text={error} />
      <div className="grid gap-8 lg:grid-cols-[300px_1fr] xl:gap-12">
        <div className="mx-auto w-[300px] lg:mx-0">
          <div className="relative aspect-[9/16] overflow-hidden rounded-[34px] bg-raised shadow-[0_0_0_7px_#15161a,0_0_0_8px_#33363d,0_40px_120px_-20px_rgb(var(--aglow)/.28)]"><Moving m={v.media} className="absolute inset-0 size-full" /><i className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/50" />
            <p className="absolute left-5 right-5 top-5 flex items-center justify-between gap-3 text-[13.5px] font-semibold"><span className="truncate">@{v.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')}</span></p>
            <div key={show.name + show.lang} className="pop absolute inset-x-5 bottom-6" lang={show.lang}><p className="big text-[31px]" lang={bulgar(show.lang, show.line)}>{show.line}</p><span className="mt-4 inline-flex items-center gap-2 rounded-full bg-a px-4 py-2 text-[14.5px] font-bold text-on"><Icon n="play" s={13} />{w.mine}</span></div>
          </div>
          <p className="mt-4 text-center text-[14px] text-soft">{show.name === v.name ? 'The original' : `How ${show.name} reads it`}</p>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-start gap-x-6 gap-y-3"><span className="big rounded-2xl bg-a px-4 pb-1.5 pt-2 text-[52px] leading-none text-on">{v.times.toFixed(1)}×</span><div className="order-last min-w-0 basis-full md:order-none md:flex-1 md:basis-0"><h1 className="text-[27px] font-semibold leading-tight tracking-tight md:text-[32px]">{v.hook}</h1><button type="button" onClick={() => person(v.code)} className="mt-2 flex items-center gap-2.5 text-[15.5px] text-soft hover:text-white"><Face name={v.name} s={26} />{v.name}<Flag cc={v.cc} />{v.city}<Plat p={v.platform} /></button></div><span className={`tag mt-2 ${gradeTone[v.grade]}`}>{GRADE_NAME[v.grade]}</span></div>
          <dl className="mt-7 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-4">{[...(v.views ? [['Views', short(v.views)]] : []), ['Clicks', n0(v.clicks)], ['Tickets', n0(v.tickets)], ['Sales', eur0(v.eur)]].map(([k, x]) => <div key={k}><dd className="tab text-[25px] font-semibold">{x}</dd><dt className="text-[14px] text-soft">{k}</dt></div>)}</dl>
          <div className="mt-6"><div className="mb-1.5 flex justify-between text-[14px] text-soft"><span>Tickets per 100 clicks: <b className="tab text-text">{pct1(v.rate)}</b></span><span>{COUNTRIES[v.cc].name}: <span className="tab">{pct1(v.avg)}</span></span></div><Range low={v.low} high={v.high} rate={v.rate} avg={v.avg} max={Math.max(0.09, v.high * 1.15)} /></div>
          <div className="mt-7 grid gap-x-10 gap-y-5 border-t border-edge pt-6 sm:grid-cols-2"><div><h2 className="text-[14px] text-soft">Why it won</h2><p className="mt-1.5 text-[16.5px] leading-snug">{v.why.hook}</p></div><div><h2 className="text-[14px] text-soft">Where this kind of video sells best</h2><p className="mt-2 flex flex-wrap gap-2">{v.why.next.map(c => <span key={c} className="tag !h-8 !px-3 !text-[14px]"><Flag cc={c} w={18} />{countryName(c)}</span>)}</p></div></div>
          {ask && <div className="mt-8 rounded-[24px] bg-white/[.05] p-5 md:p-6"><div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5"><label className="min-w-[220px] flex-1 text-[15px] text-soft">Creators<span className="float-right"><b className="tab text-[21px] font-semibold text-text">{list.length}</b></span><input type="range" min={10} max={top} value={Math.min(n, top)} onChange={x => setN(+x.target.value)} style={{ ['--v' as string]: `${((Math.min(n, top) - 10) / (top - 10)) * 100}%` }} className="mt-1" /></label><button type="button" className="btn !min-h-[58px] !px-8 !text-[18px]" disabled={busy || !list.length} onClick={send}><Icon n="send" s={19} />Recommend to {list.length} creators</button></div><p className="mt-4 text-[15px] text-soft">{lands} countries, {langs} languages. {first} gets {IDEA.pct}% of every ticket they sell with it.</p></div>}
        </div>
      </div>
      <section className="mt-14">{ask ? <Chosen pen={d.ai ? <button type="button" className="btn ghost s" disabled={pen} onClick={write}><Icon n="spark" s={17} />{pen ? 'Claude is writing' : 'Claude, new first lines'}</button> : null} list={list} skip={c => setSkip([...skip, c])} see={f => setSee(f && { lang: f.lang, line: f.line, name: f.name })} /> : <Versions r={run} format={v.format} first={first} again={d.fits.length > 9 ? () => setMore(true) : undefined} open={person} />}</section>
    </div>
  );
}
/** Who gets the idea, picked by the numbers. A cross leaves one out, the next best moves up. */
function Chosen({ list, skip, see, pen }: { pen: React.ReactNode; list: Fit[]; skip: (code: string) => void; see: (f: Fit | null) => void }) {
  const [all, setAll] = useState(false), few = all ? list : list.slice(0, 12);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="big text-[34px] md:text-[42px]">Who should film it</h2>{pen}</div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" onMouseLeave={() => see(null)}>{few.map(f => <article key={f.code} onMouseEnter={() => see(f)} className="group relative flex items-start gap-4 rounded-[20px] bg-white/[.04] p-4 pr-12 transition-colors hover:bg-white/[.08]"><span className="mt-1 shrink-0"><Flag cc={f.cc} w={34} /></span><div className="min-w-0"><p className="text-[17px] font-semibold leading-snug" lang={f.lang}>{f.line}</p><p className="mt-1.5 truncate text-[14.5px] text-soft">{f.name}, {f.city}</p><p className="mt-0.5 text-[14.5px] text-a">{f.why}</p></div><button type="button" aria-label={`Leave out ${f.name}`} title="Leave out" onClick={() => skip(f.code)} className="absolute right-2.5 top-2.5 grid size-9 place-items-center rounded-full text-dim transition hover:bg-white/10 hover:text-white"><Icon n="x" s={16} /></button></article>)}</div>
      {list.length > 12 && <button type="button" className="btn ghost s mt-5" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${list.length}`}</button>}
    </>
  );
}
/** Every version is a tile. The ones that sell get brighter. */
function Versions({ r, format, first, again, open }: { r: Now & { versions: Version[] }; format: string; first: string; again?: () => void; open: (code: string) => void }) {
  const up = [...r.versions].sort((a, b) => b.tickets - a.tickets || b.views - a.views || (a.state === b.state ? 0 : a.state === 'filming' ? -1 : 1)), on = up.filter(v => v.state === 'posted'), wait = up.filter(v => v.state !== 'posted'), top = Math.max(1, up[0]?.tickets ?? 1), beat = on.filter(v => v.best).length;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4"><div><h2 className="big text-[34px] md:text-[42px]">{r.filmed} of {r.asked} creators filmed it</h2><p className="mt-2 text-[16px] text-soft">{r.done ? `${beat} ${beat === 1 ? 'version sells' : 'versions sell'} better than the original` : <span className="live gap-2.5">New versions come in</span>}</p></div>{again && <button type="button" className="btn ghost s" onClick={again}><Icon n="send" s={16} />Recommend to more</button>}</div>
      <dl className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-edge bg-edge sm:grid-cols-3 lg:grid-cols-6">{([['Views', <Count key="c" n={r.views} f={x => short(Math.round(x))} />], ['Tickets', <Count key="a" n={r.tickets} />], ['Sales', <Count key="b" n={r.eur} f={x => '€' + n0(x)} />], ['Countries', r.countries], ['Languages', r.langs], [`${first} gets`, <Count key="f" n={r.idea} f={x => '€' + n0(x)} />]] as [string, React.ReactNode][]).map(([k, x]) => <div key={k} className="bg-[#08090a] px-5 py-4"><dd className="big text-[38px]">{x}</dd><dt className="mt-1 text-[14px] text-soft">{k}</dt></div>)}</dl>
      {on.length > 0 && <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">{on.map((v, i) => { const f = v.tickets / top, m = mediaFor(format, i * 3 + v.code.length); return (
        <button key={v.code} type="button" onClick={() => open(v.code)} className="pop group relative aspect-[9/14] overflow-hidden rounded-[18px] text-left" style={{ boxShadow: v.tickets ? `0 0 0 1.5px rgb(var(--aglow) / ${0.25 + f * 0.75}), 0 0 ${f * 46}px -8px rgb(var(--aglow) / ${f * 0.8})` : '0 0 0 1px rgb(255 255 255 / .12)' }}><img src={cover(m, true)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" /><i className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-black/35" /><span className="absolute inset-x-3 top-3 flex items-center justify-between"><Flag cc={v.cc} w={24} />{v.best && <span className="rounded-full bg-a px-2.5 text-[13px] font-bold text-on">Beats it</span>}</span>
          <span className="absolute inset-x-3.5 bottom-3.5"><b className="line-clamp-3 block text-[15px] font-semibold leading-tight" lang={v.lang}>{v.line}</b><span className="mt-2 flex items-end justify-between gap-2"><span className="min-w-0"><span className="block truncate text-[13px] text-white/80">{v.name}</span><span className="tab block text-[13px] text-white/60">{short(v.views)} views</span></span><b className="big shrink-0 text-[34px] leading-[.8] text-a">{v.tickets}</b></span></span></button>); })}</div>}
      {wait.length > 0 && <><h3 className="mb-3 mt-9 text-[17px] font-semibold">{wait.length} have it in their app</h3><div className="flex flex-wrap gap-2">{wait.map(v => <button key={v.code} type="button" onClick={() => open(v.code)} className="flex min-h-10 items-center gap-2.5 rounded-full bg-white/[.05] pl-3 pr-4 text-[14.5px] text-soft transition-colors hover:bg-white/[.1] hover:text-white"><Flag cc={v.cc} w={19} />{v.name}{v.state === 'filming' && <span className="live text-a">films now</span>}</button>)}</div></>}
      <p className="mt-7 text-[14px] text-dim">Sample results: 44 of 100 invented creators film an idea.</p>
    </>
  );
}
