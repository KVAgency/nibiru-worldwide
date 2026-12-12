'use client';
// The artist's own page: where the song stands, what the next step asks, which creators to repost, what came in.
import { WhoBrought } from './brought';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '@/lib/geo';
import { STEPS, type Gate, type SongVideo } from '@/lib/label';
import { artistWords, put } from '@/lib/artist-words';
import { eur, num, short, brief } from '@/lib/i18n';
import { photo } from '@/lib/media';
import { Climb, Vinyl } from './artist-send';
import { toneOf } from './hq/content';
import { Player } from './song';
import { Copy, Count, Film, Flag, Icon, LangPick, useLive } from './ui';

const DAY = 864e5;
export function ArtistHome({ lang, as }: { lang: Lang; as: string }) {
  const w = artistWords(lang), { data: d, error, reload } = useLive<any>(`/api/artist${as ? `?as=${encodeURIComponent(as)}` : ''}`, 3000), [pick, setPick] = useState(''), [note, setNote] = useState(''), [sure, setSure] = useState(false), off = useRef<ReturnType<typeof setTimeout>>(undefined);
  const tell = (x: string) => { setNote(x); clearTimeout(off.current); off.current = setTimeout(() => setNote(''), 3400); };
  const post = async (b: object) => { try { return await (await fetch('/api/artist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...b, as }) })).json(); } catch { return { error: 'No connection. Check your internet and try again.' }; } };
  const s = d?.songs.find((x: any) => x.id === pick) ?? d?.songs[0];
  if (!d) return <main lang={lang === 'ro' ? 'ro' : 'en'} data-world="gr" className="grid min-h-dvh place-items-center px-5 text-center">{error ? <div><h1 className="big text-[clamp(2.4rem,7vw,4.4rem)]">{w.none1}</h1><p className="mt-4 text-[18px] text-soft">{w.noneb}</p><a href="/artists/new" className="btn mt-8"><Icon n="music" s={19} />{w.send}</a></div> : <Vinyl id="morenito" className="w-[120px]" style={{ animation: 'spin 2.4s linear infinite' }} />}</main>;
  return (
    <main lang={lang === 'ro' ? 'ro' : 'en'} data-world="gr" className="relative isolate min-h-dvh overflow-x-clip">
      {s && <img key={s.id} src={photo(toneOf(s.id)[2])} alt="" className="absolute inset-x-0 top-0 -z-20 h-[min(100svh,960px)] w-full object-cover object-center opacity-40" />}<i className="absolute inset-x-0 top-0 -z-10 h-[min(100svh,960px)] bg-[linear-gradient(180deg,rgb(0_0_0/.72),rgb(0_0_0/.55)_45%,#000)]" />
      <div className="mx-auto w-full max-w-[1320px] px-5 pb-14 md:px-10">
        <header className="flex items-center justify-between gap-4 pt-6"><a href="/artists" className="text-[19px] font-semibold tracking-tight">Global Records</a><span className="flex items-center gap-2.5 md:gap-4">{d.acting && <a href="/hq/songs" className="text-[15px] font-medium text-soft hover:text-white">{w.team}</a>}<LangPick lang={lang} className="max-md:hidden" />{!d.sample && <a href="/artists/new" className="btn s !min-h-[42px]"><Icon n="plus" s={16} />{w.add1}</a>}</span></header>
        {d.sample && <p className="mt-3 text-[14px] text-dim">{w.sample}</p>}
        {d.songs.length > 1 && <nav aria-label={w.mysongs} className="noscroll -mx-5 mt-6 flex gap-2.5 overflow-x-auto px-5 md:mx-0 md:px-0">{d.songs.map((x: any) => <button key={x.id} type="button" aria-pressed={x.id === s.id} onClick={() => setPick(x.id)} className="flex shrink-0 items-center gap-3 rounded-full bg-white/[.07] py-1.5 pl-1.5 pr-5 text-[15.5px] font-medium text-soft transition hover:text-white aria-pressed:bg-white aria-pressed:text-black"><Vinyl id={x.id} className="w-9 !shadow-none" />{x.title}</button>)}</nav>}
        {s ? <Song key={s.id} s={s} now={d.now} rules={d.rules} lang={lang} repost={async (v: SongVideo) => { const r = await post({ type: 'reposted', song: s.id, video: v.id }); tell(r.error ?? put(w.thanks, { x: r.name, n: r.eur })); if (!r.error) reload(); }} /> : <div className="grid min-h-[60dvh] place-items-center text-center"><a href="/artists/new" className="btn !min-h-[62px] !px-9 !text-[19px]"><Icon n="music" s={21} />{w.send}</a></div>}
        {!d.sample && <footer className="mt-20 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-edge pt-6 text-[15px] text-soft">{sure ? <><span className="text-text">{w.sure}</span><button type="button" className="btn ghost s" onClick={() => setSure(false)}>{w.no}</button><button type="button" className="btn danger s" onClick={async () => { const r = await post({ type: 'leave' }); if (r.error) tell(r.error); else location.href = '/artists'; }}>{w.yesdel}</button></> : <><button type="button" className="min-h-10 hover:text-white" onClick={async () => { await post({ type: 'out' }); location.href = '/artists'; }}>{w.out}</button><button type="button" className="min-h-10 hover:text-white" onClick={() => setSure(true)}>{w.gone}</button></>}</footer>}
      </div>
      <p role="status" aria-live="polite" className={`fixed inset-x-0 bottom-7 z-50 mx-auto w-fit max-w-[90vw] rounded-full bg-white px-6 py-3.5 text-[16px] font-semibold text-black shadow-[0_20px_60px_#000] transition duration-300 ${note ? '' : 'pointer-events-none translate-y-6 opacity-0'}`}>{note}</p>
    </main>
  );
}

function Song({ s, now, rules, lang, repost }: { s: any; now: number; rules: any; lang: Lang; repost: (v: SongVideo) => Promise<void> }) {
  const w = artistWords(lang), goal = Math.max(0, s.step - 1), [at, setAt] = useState(0), [look, setLook] = useState<number | null>(null), on = look ?? at, f = s.f, m = s.m, streams = f.streams.reduce((a: number, x: any) => a + x.n, 0), fromStreams = m.parts.filter((p: any) => p.role === 'Artist').reduce((a: number, p: any) => a + p.eur, 0), day = Math.max(1, Math.ceil((now - s.stepAt) / DAY)), live = !s.stopped && s.step > 0, wait = s.links as { name: string; url: string }[];
  // The record climbs to its step when the page opens, and again the moment the label opens the next one.
  useEffect(() => { if (at === goal) return; if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setAt(goal); return; } const t = setTimeout(() => setAt(at + Math.sign(goal - at)), at ? 560 : 700); return () => clearTimeout(t); }, [at, goal]);
  const state = s.stopped ? `${w.stopped}. ${w.stoppedwhy}` : !s.step ? (wait.length ? put(w.waitsyes, { x: wait.map(x => x.name).join(', ') }) : w.waits) : STEPS[goal].days ? put(w.day, { n: Math.min(day, STEPS[goal].days), m: STEPS[goal].days }) : put(w.dayx, { n: day });
  return (
    <>
      <section className="grid grid-cols-1 gap-x-14 gap-y-10 pb-16 pt-8 md:pt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
        <div><p className="text-[18px] text-white/75">{s.artist}</p><h1 className="big mt-2 text-[clamp(3rem,6vw,5.6rem)]">{s.title}</h1><p className={`mt-5 text-[19px] font-semibold ${s.stopped ? 'text-soft' : 'text-a'}`}>{live && <>{w.step[goal]}. </>}{state}</p>
          <Player id={s.sound ? `a-${s.id}` : s.id} label={w.play} stop={w.stop} className="mt-7" />
          {live && <dl className="mt-9 grid grid-cols-3 gap-4">{([[f.paid + f.free, w.made], [f.views, w.views], [streams, w.streams]] as [number, string][]).map(([n, k]) => <div key={k}><dd className="big text-[clamp(2rem,3.6vw,3.2rem)]"><Count n={n} f={x => brief(x, lang)} /></dd><dt className="mt-1 text-[15px] text-soft">{k}</dt></div>)}</dl>}{live && !s.demo && s.ran?.length > 0 && <p className="mt-5 text-[14px] text-dim">{w.fleet}</p>}</div>
        <div className={s.stopped ? 'opacity-45 grayscale' : ''}><Climb lang={lang} at={at} look={on} pick={i => setLook(i === at ? null : i)} id={s.id} className="h-[330px] md:h-[480px]" /><div className="border-t border-edge2 pt-5 md:min-h-[92px]" aria-live="polite"><p className="text-[19px] font-semibold">{w.where[on]}</p><p className="mt-1 text-[17px] text-soft">{on < 4 ? put(w.pay, { x: eur(STEPS[on].budget, lang) }) : w.last}</p></div></div>
      </section>

      {!s.step && !s.stopped && <section className="pb-16">{wait.length > 0 ? <><h2 className="big text-[clamp(2.1rem,4vw,3.4rem)]">{w.theirs}</h2><div className="rows mt-4 max-w-[640px]">{wait.map(l => <div key={l.url} className="flex items-center justify-between gap-4 py-4"><span className="truncate text-[18px]">{l.name}</span><Copy text={l.url} label={<><Icon n="link" s={16} />{w.copy}</>} done={w.copied} /></div>)}</div></> : <p className="max-w-[34rem] text-[21px] leading-relaxed">{w.listens}</p>}</section>}

      {live && s.gates.length > 0 && <section className="pb-20"><h2 className="big text-[clamp(2.1rem,4vw,3.4rem)]">{put(w.reach, { x: w.step[s.step] })}</h2>{s.say === 'climb' && <p className="mt-3 text-[18px] text-soft">{w.ready}</p>}<div className="mt-7 grid gap-x-10 gap-y-8 md:grid-cols-3">{s.gates.map((g: Gate) => { const n = g.id === 'taps' ? g.have.toFixed(1) : num(Math.floor(g.have), lang); return <div key={g.id}><p className="flex items-baseline gap-2.5"><b className={`big text-[56px] font-normal ${g.ok ? 'text-a' : ''}`}>{n}{g.unit}</b><span className="text-[18px] text-soft">/ {num(g.need, lang)}{g.unit}</span>{g.ok && <span className="ml-auto grid size-9 place-items-center self-center rounded-full bg-a text-on"><Icon n="check" s={20} /></span>}</p><span className="mt-3 block h-2 overflow-hidden rounded-full bg-white/10"><i className={`block h-full rounded-full transition-[width] duration-1000 ${g.ok ? 'bg-a' : 'bg-white'}`} style={{ width: `${Math.max(2, Math.min(100, (g.have / g.need) * 100))}%` }} /></span><p className="mt-3 text-[16px] text-soft">{w[({ taps: 'gtaps', free: 'gfree', back: 'gback', videos: 'gvideos' } as const)[g.id]]}</p></div>; })}</div></section>}

      {live && s.videos.length > 0 && <section className="grid grid-cols-1 gap-x-8 gap-y-7 pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
        <div><h2 className="big text-[clamp(2.1rem,4vw,3.4rem)]">{w.repost}</h2><p className="mt-3 max-w-[24rem] text-[17px] leading-relaxed text-soft">{put(w.repostwhy, { x: rules.repost })}</p>{s.reposted.length > 0 && <div className="rows mt-6 max-lg:hidden">{s.reposted.map((v: SongVideo) => <p key={v.id} className="flex items-center gap-3 py-3 text-[15.5px]"><Icon n="check" s={17} className="text-a" /><span className="min-w-0 flex-1 truncate">{v.name}</span>{!!v.repost?.views && <span className="tab text-soft">+{short(v.repost.views)}</span>}</p>)}</div>}</div>
        <div className="noscroll -mx-5 grid snap-x auto-cols-[68%] grid-flow-col gap-4 overflow-x-auto px-5 sm:auto-cols-[40%] md:mx-0 md:auto-cols-fr md:px-0">{s.videos.map((v: SongVideo) => <Card key={v.id} v={v} lang={lang} go={repost} />)}</div></section>}

      {live && s.who.length > 0 && <section className="pb-20"><h2 className="big mb-7 text-[clamp(2.1rem,4vw,3.4rem)]">{w.who}</h2><WhoBrought list={s.who} lang={lang} w={{ views: w.wviews, taps: w.wtaps, plays: w.wplays }} /></section>}

      {live && (streams > 0 || m.artist > 0) && <section className="grid grid-cols-1 gap-x-16 gap-y-12 pb-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div><h2 className="text-[19px] font-semibold">{w.got}</h2><p className="big mt-2 text-[clamp(4rem,8vw,7rem)] text-a"><Count n={m.artist} f={x => eur(Math.round(x), lang)} /></p><dl className="rows mt-5 max-w-[420px]">{([[w.fromstreams, fromStreams], [w.fromshows, m.artist - fromStreams]] as [string, number][]).filter(([, v], i) => !i || v > 0.5).map(([k, v]) => <div key={k} className="flex justify-between py-3 text-[17px]"><dt className="text-soft">{k}</dt><dd className="tab font-semibold">{eur(Math.round(v), lang)}</dd></div>)}</dl></div>
        <div><h2 className="text-[19px] font-semibold">{w.bycountry}</h2><div className="mt-5 grid gap-3.5">{[...f.streams].sort((a: any, b: any) => b.n - a.n).slice(0, 6).map((x: any, _: number, all: any[]) => <div key={x.cc} className="grid grid-cols-[30px_minmax(0,9rem)_minmax(0,1fr)_auto] items-center gap-4 text-[16px]"><Flag cc={x.cc} w={30} /><span className="truncate">{new Intl.DisplayNames([lang === 'ro' ? 'ro' : 'en'], { type: 'region' }).of(x.cc)}</span><span className="h-2.5 overflow-hidden rounded-full bg-white/[.07]"><i className="block h-full rounded-full bg-a" style={{ width: `${(x.n / all[0].n) * 100}%` }} /></span><b className="tab font-semibold">{num(x.n, lang)}</b></div>)}</div></div></section>}
    </>
  );
}
function Card({ v, lang, go }: { v: SongVideo; lang: Lang; go: (v: SongVideo) => Promise<void> }) {
  const w = artistWords(lang), [busy, setBusy] = useState(false);
  return (
    <article className="snap-start"><div className="relative aspect-[9/14] overflow-hidden rounded-[24px] bg-raised">{v.media.v ? <Film src={v.media.v} className="absolute inset-0 size-full" /> : <img src={photo(v.media.p)} alt="" className="zoom absolute inset-0 size-full object-cover" />}<i className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40" />{v.repost?.status === 'asked' && <span className="tag absolute left-4 top-4 !h-8 !bg-a !px-3 !text-[13.5px] !text-on">{w.asked}</span>}
      <div className="absolute inset-x-4 bottom-4"><p className="big text-[26px] !leading-[1.06]">{v.hook}</p><p className="mt-2.5 flex items-center gap-2.5 text-[15px]"><Flag cc={v.cc} w={22} /><span className="min-w-0 truncate">{v.name}</span><span className="tab ml-auto shrink-0 text-white/70">{short(v.views)} {w.views}</span></p></div></div>
      <div className="mt-3.5 grid gap-2"><button type="button" className="btn w-full" disabled={busy} onClick={async () => { setBusy(true); await go(v); setBusy(false); }}><Icon n="check" s={18} />{w.did}</button>{v.url && <Copy text={v.url} label={<><Icon n="link" s={16} />{w.see}</>} done={w.copied} className="btn ghost w-full" />}</div></article>
  );
}
