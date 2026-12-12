'use client';
import { town } from '@/lib/towns';
import { useState } from 'react';
import { Count, Copy, Face, Film, Flag, Icon, ago } from '@/components/ui';
import { Pages, Pass } from '@/components/pass';
import { toast } from '@/components/hq/bits';
import { Disc, TONE } from '@/components/hq/content';
import { hookOf, recText } from '@/lib/lines';
import { IDEA, eventById, levelFor, nextLevel, pagesOf, runsOf, LEVEL_COLOR } from '@/lib/brand';
import { countryName } from '@/lib/geo';
import { EVENT_MEDIA, cover, photo } from '@/lib/media';
import { partName, shots, tickets } from '@/lib/app-words';
import { compact, dates, dec, kit, num, share } from '@/lib/i18n';
import { peopleOf } from '@/lib/reach';
import { passWords, site } from '@/lib/site';
import { IN, PROVE, fitScore } from '@/lib/score';
import { MissionCard, SongCard } from './rest';
import { Score } from '@/components/score';
import { Plat } from '@/components/hq/bits';
import { passEv, useMe } from './shell';

export function Home() {
  const { d, lang, t, e, make, origin } = useMe(), m = d.me, lv = levelFor(m.tickets), nx = nextLevel(m.tickets), media = EVENT_MEDIA[m.ev], p = nx ? (m.tickets - lv.at) / (nx.at - lv.at) : 1, perks = passWords(lang)[3], task = d.missions.find((x: any) => !x.done), pages = pagesOf(m);
  return (
    <div className="space-y-5 md:space-y-6">
      {m.status === 'check' && <Gate />}
      {m.doors[0] === 'songs' && d.songs[0] && <div data-world="gr"><SongCard x={d.songs[0]} /></div>}
      {d.ideas.length > 0 && d.now - d.ideas[0].at < 864e5 && <Idea />}
      {d.collab && !d.collab.said && <Together />}
      <section className="relative isolate overflow-hidden rounded-[30px]">
        {media.v ? <Film src={media.v} className="absolute inset-0 -z-20 size-full" /> : <img src={photo(media.p)} alt="" className="zoom absolute inset-0 -z-20 size-full object-cover" />}<i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.45),rgb(0_0_0/.88))] md:bg-[linear-gradient(90deg,rgb(0_0_0/.35),rgb(0_0_0/.78)_55%)]" />
        <div className="grid items-center gap-x-12 gap-y-7 p-5 pb-7 md:grid-cols-[auto_minmax(0,1fr)] md:p-10"><div className="mx-auto pt-1"><Pass name={m.name} city={m.city} spot={d.rank.city.rank} code={m.code} level={lv.n} ev={passEv(m)} runs={runsOf(m)} lang={lang} w="min(52vw, 268px)" strap={false} /></div>
          <div><p className="text-[16px] text-white/75">{t('earned')}</p><p className="big text-[clamp(4rem,9.5vw,7.6rem)] leading-[0.92] text-a"><Count n={m.earned} f={x => e(Math.round(x * 100) / 100)} /></p>
            <dl className="mt-4 flex gap-6 md:gap-9">{([[peopleOf(m.views), t('people')], [m.clicks, t('clicks')], [m.sold, t('tickets')]] as const).map(([v, k], i) => <div key={k}><dd className="whitespace-nowrap text-[26px] font-semibold leading-tight"><Count n={v} f={x => (i ? num(x, lang) : compact(x, lang))} /></dd><dt className="text-[15px] text-white/75">{k}</dt></div>)}</dl>
            <div className="mt-7"><div className="flex items-end justify-between gap-4 text-[15.500px]"><b className="font-semibold">{lv.name}, {share(lv.pct, lang)}</b>{nx && <span className="text-right text-white/85">{t('tonext', { level: nx.name, x: tickets(lang, nx.at - m.tickets) })}</span>}</div><div className="mt-2.5 h-3 overflow-hidden rounded-full bg-white/15"><i className="block h-full rounded-full transition-[width] duration-1000" style={{ width: `${Math.max(3, p * 100)}%`, background: `linear-gradient(90deg, ${LEVEL_COLOR[lv.n]}, ${LEVEL_COLOR[nx?.n ?? 5]})` }} /></div>{nx && <p className="mt-2.5 text-[14.500px] text-white/75">{share(nx.pct, lang)}. {perks[nx.n - 1]}</p>}</div>
            <div className="mt-7 flex flex-wrap gap-3"><button type="button" className="btn flex-1 md:flex-none" onClick={() => make()}><Icon n="plus" s={19} />{t('newlink')}</button><Copy text={`${origin}/${m.slug}`} label={<><Icon n="link" s={19} />{t('mylink')}</>} done={t('copied')} className="btn ghost flex-1 md:flex-none" /></div>{pages.length > 1 ? <div className="mt-5 rounded-[22px] bg-black/45 px-5 py-4 backdrop-blur"><Pages lang={lang} host={origin.replace(/^https?:\/\//, '')} pages={pages} songs={false} /></div> : <p className="mt-4 break-all font-code text-[15.500px] text-white/75">{origin.replace(/^https?:\/\//, '')}/<b className="font-semibold text-white">{m.slug}</b></p>}
          </div></div>
      </section>
      {m.social && <Channels />}
      {m.doors[0] !== 'songs' && runsOf(m).includes('gr') && d.songs[0] && <div data-world="gr"><SongCard x={d.songs[0]} /></div>}
      {d.ideas.length > 0 && d.now - d.ideas[0].at >= 864e5 && <Idea />}
      {d.mine.filter((x: any) => x.filmed > 0 || !x.done).slice(0, 1).map((x: any) => <Mine key={x.id} x={x} />)}
      {d.collab?.said && <Together />}
      {d.drop && <Drop />}
      {d.reposts.filter((x: any) => d.now - x.at < 4 * 864e5).slice(0, 1).map((x: any) => <section key={x.id} data-world="gr" className="panel flex items-center gap-5 p-5"><Disc id={x.sid} className="!w-[76px] shrink-0 !rounded-[16px]" /><div className="min-w-0 flex-1"><h2 className="text-[18px] font-semibold leading-snug">{t('reposted', { x: x.by })}</h2><p className="mt-0.5 truncate text-[15.500px] text-soft">{x.song}, {ago(x.at, d.now)}</p></div><b className="big text-[38px] font-normal text-a">+{e(d.repost)}</b></section>)}
      {d.mails.slice(0, 2).map((x: any) => <section key={x.id} className="panel flex items-start gap-4 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/[.08]"><Icon n="mail" /></span><div><h2 className="text-[14.500px] text-soft">{t('team')}, {ago(x.at, d.now)}</h2><p className="mt-0.5 text-[17px] leading-snug">{x.body}</p></div></section>)}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {task && <MissionCard m={task} className="md:!min-h-0" />}
        <section className="panel p-6"><h2 className="text-[15px] text-soft">{t('sales')}</h2>{!d.sales.length ? <p className="mt-2 text-[18px] leading-snug">{t('nosales')}</p> : <div className="rows mt-1">{d.sales.slice(0, 5).map((s: any) => <div key={s.id} className="flex items-center gap-3.5 py-3"><Flag cc={s.cc} w={26} /><span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[16px] font-semibold">{s.qty} × {eventById(s.ev).name}</b><span className="text-[14px] text-soft">{countryName(s.cc, lang)}, {ago(s.at, d.now)}</span></span><b className="tab text-[18px] font-semibold text-a">+{e(s.paid)}</b></div>)}</div>}</section>
      </div>
      <p className="px-1 text-[13.500px] text-dim">Rates and gifts are drafts for the organiser. Hackstage prototype by Alex and Darius.</p>
    </div>
  );
}
/** Followers on every channel, next to the score they make. */
function Channels() {
  const { d, lang } = useMe(), m = d.me, all = m.social.reduce((a: number, x: [string, number]) => a + x[1], 0), f = fitScore(m);
  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-2"><section className="panel flex min-w-0 flex-col p-5 sm:p-6"><div className="flex items-center gap-4"><Face name={m.name} s={60} /><div className="min-w-0"><h2 className="text-[24px] font-semibold leading-tight">{m.name}</h2><p className="mt-1 flex items-center gap-2 text-[15.500px] text-soft"><Flag cc={m.cc} w={18} />{town(m.cityName, lang)}</p></div><p className="ml-auto text-right"><b className="big block text-[clamp(2.4rem,6vw,3.4rem)] leading-[.95]"><Count n={all} f={x => num(Math.round(x), lang)} /></b><span className="text-[14.500px] text-soft">{partName(lang, 'Followers')}</span></p></div>
      <div className="mt-7 grid flex-1 content-around gap-5">{m.social.map(([p, n]: [string, number]) => <div key={p}><p className="flex items-center gap-3 text-[17px]"><Plat p={p} />{p}<b className="tab ml-auto text-[21px] font-semibold">{num(n, lang)}</b></p><i className="mt-2.5 block h-2 overflow-hidden rounded-full bg-lift"><i className="block h-full rounded-full bg-a" style={{ width: `${(n / m.social[0][1]) * 100}%` }} /></i></div>)}</div></section>
      <Score lang={lang} total={f.total} parts={f.parts} /></div>
  );
}
/** A video that sells somewhere else, picked for this creator: the first line in their language, three shots, one button. */
function Idea() {
  const { d, lang, t, make } = useMe(), [i, set] = useState(0), x = d.ideas[i % d.ideas.length], w = recText(lang), v = x.media;
  return (
    <section data-world={eventById(x.ev).world} className="pop relative isolate overflow-hidden rounded-[30px] bg-[#070b08] shadow-[inset_0_0_0_1.5px_rgb(var(--aglow)/.45)]"><img src={cover(v, true)} alt="" className="absolute inset-0 -z-20 size-full scale-110 object-cover opacity-45 blur-2xl" /><i className="absolute inset-0 -z-10 bg-black/60" />
      <div className="grid grid-cols-1 items-center gap-x-10 gap-y-6 p-5 md:grid-cols-[236px_minmax(0,1fr)] md:p-8">
        <div key={x.id} className="pop relative mx-auto aspect-[9/15] w-[min(58vw,220px)] overflow-hidden rounded-[30px] border-[6px] border-[#17181c] bg-black shadow-[0_30px_80px_-20px_#000,0_0_0_1px_rgb(255_255_255/.16)] md:w-full">{v.v ? <Film src={v.v} className="absolute inset-0 size-full" /> : <img src={photo(v.p)} alt="" className="zoom absolute inset-0 size-full object-cover" />}<i className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/.45),transparent_32%,transparent_55%,rgb(0_0_0/.85))]" /><p className="absolute inset-x-4 top-[30%] text-center text-[20px] font-extrabold leading-[1.12] [text-shadow:0_2px_14px_#000,0_0_3px_#000]">{x.hook}</p><p className="absolute inset-x-4 bottom-4 flex items-baseline justify-between text-[13.5px] font-semibold"><Flag cc={x.cc} w={22} /><span className="tab text-a">{w.sold}: {num(x.sold, lang)}</span></p></div>
        <div><p className="tag good !h-8 !px-3.5 !text-[15px]">{w.rec}</p><h2 className="mt-4 text-[clamp(1.6rem,3.2vw,2.3rem)] font-semibold leading-[1.12] tracking-tight">{t('sellsit', { name: x.owner, x: tickets(lang, x.sold) })}</h2><p className="mt-2 text-[17px] text-white/75">{x.why.k === 'sells' ? t('whysells', { x: dec(+x.why.x, lang) }) : t('whysame')}</p>
          <ol className="mt-6 grid gap-2.5">{shots(lang, hookOf(x.format)).map((s, k) => <li key={k} className="flex items-center gap-4 text-[17px]"><span className="big grid size-9 shrink-0 place-items-center rounded-full bg-white/[.12] text-[18px]">{k + 1}</span>{s}</li>)}</ol>
          <div className="mt-7 flex flex-wrap gap-3"><button type="button" className="btn !min-h-[56px] flex-1 !px-9 !text-[18px] md:flex-none" onClick={() => make({ to: x.ev, format: x.format, title: x.hook, from: x.id })}><Icon n="play" s={17} />{w.mine}</button>{d.ideas.length > 1 && <button type="button" className="btn ghost !min-h-[56px]" onClick={() => set(i + 1)}>{t('another')}</button>}</div></div></div></section>
  );
}
/** This creator's own video went to others. Their versions, and what the idea earns. */
function Mine({ x }: { x: any }) {
  const { lang, t, e } = useMe();
  return (
    <section className="panel overflow-hidden"><div className="grid grid-cols-1 gap-x-10 gap-y-6 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:p-8">
      <div><h2 className="big text-[clamp(2.2rem,4.4vw,3.4rem)]">{site(lang).w4}</h2><p className="mt-3 text-[17px] text-soft">{t('ideapct', { pct: IDEA.pct })}</p>
        <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-4">{([[<Count key="a" n={x.idea} f={y => e(Math.round(y))} />, t('earned')], [<Count key="b" n={x.tickets} f={y => num(y, lang)} />, t('tickets')], [`${x.filmed}/${x.asked}`, t('filmed')]] as [React.ReactNode, string][]).map(([v, k], i) => <div key={k}><dd className={`big text-[44px] ${i ? '' : 'text-a'}`}>{v}</dd><dt className="mt-1 text-[15px] text-soft">{k}</dt></div>)}</dl></div>
      <div className="rows">{x.top.map((v: any) => <div key={v.code} className="flex items-center gap-4 py-3"><Flag cc={v.cc} w={30} /><span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-semibold">{v.line}</b><span className="block truncate text-[14px] text-soft">{v.name}, {town(v.city, lang)}</span></span><b className="tab text-[20px] font-semibold">{v.tickets}</b></div>)}</div></div></section>
  );
}
/** An artist asks this creator. Yes puts them in, no takes the card away. */
function Together() {
  const { d, t, e, act, reload, go } = useMe(), x = d.collab, [busy, setBusy] = useState(false), say = async (yes: boolean) => { setBusy(true); const r = await act('collabsay', { id: x.id, yes }); setBusy(false); if (r.error) toast(r.error, true); else reload(); };
  return (
    <section data-world="gr" className="pop relative isolate overflow-hidden rounded-[30px]"><img src={photo(TONE[x.song]?.[2] ?? 'galmoon')} alt="" className="zoom absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10" style={{ background: `linear-gradient(100deg, ${TONE[x.song]?.[1]}66, rgb(0 0 0/.8) 45%, rgb(0 0 0/.92))` }} />
      <div className="grid items-center gap-x-10 gap-y-6 p-6 md:grid-cols-[200px_minmax(0,1fr)] md:p-9"><Disc id={x.song} className="mx-auto !max-w-[170px] shadow-2xl md:!max-w-none" />
        <div className="text-center md:text-left"><h2 className="big text-[clamp(2.3rem,4.8vw,3.8rem)]">{x.said ? x.in : x.ask}</h2><p className="mt-4 flex items-center justify-center gap-4 text-[19px] font-semibold md:justify-start">{x.title}{x.eur > 0 && <span className="big text-[34px] text-a">{e(x.eur)}</span>}</p><p className="mx-auto mt-1.5 max-w-[36rem] text-[17px] leading-relaxed text-white/85 md:mx-0">{x.text}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">{x.said ? <button type="button" className="btn !min-h-[56px] !px-8" onClick={() => go('songs')}><Icon n="music" s={19} />{t('opensong')}</button> : <><button type="button" className="btn !min-h-[56px] !px-9 !text-[18px]" disabled={busy} onClick={() => say(true)}>{x.yes}</button><button type="button" className="btn ghost !min-h-[56px]" disabled={busy} onClick={() => say(false)}>{t('nothx')}</button></>}</div></div></div></section>
  );
}
/** Below 30 points the spot stays closed until the first sales, or the first song video, prove it. */
function Gate() {
  const { d, lang, t } = useMe(), m = d.me, song = m.doors[0] === 'songs', max = song ? PROVE.views : PROVE.tickets, n = Math.min(max, song ? Math.max(0, ...d.posts.filter((p: any) => p.song).map((p: any) => p.views)) : m.sold);
  if (m.fit >= IN) return <p className="rounded-2xl bg-warn/15 px-5 py-3.5 text-[15.500px] text-[#ffcb6b]">{t('waiting')}</p>;
  return <section className="panel flex flex-wrap items-center gap-x-8 gap-y-4 p-5 md:px-7"><p className="min-w-0 flex-1 basis-[300px] text-[16.500px] leading-snug">{t(song ? 'gates' : 'gate', { p: IN, n: PROVE.tickets, v: num(PROVE.views, lang) })}</p><div className="min-w-[180px] flex-1 md:max-w-[300px]"><p className="tab text-right text-[15px] font-semibold">{num(n, lang)}/{num(max, lang)}</p><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15"><i className="block h-full rounded-full bg-[#ffcb6b]" style={{ width: `${Math.max(3, (n / max) * 100)}%` }} /></div></div></section>;
}
/** The campaign of the day: news, text and link, ready to post. */
function Drop() {
  const { d, lang, t, origin, act, reload } = useMe(), x = d.drop, ev = eventById(x.ev), [link, setLink] = useState(''), [busy, setBusy] = useState(false), url = link || `${origin}/${d.me.slug}?ev=${ev.id}`, k = kit(lang, { city: town(d.me.cityName, lang), event: ev.name, dates: dates(lang, ev.from, ev.to), link: url }), go = async () => { setBusy(true); const r = await act('link', { to: ev.id, platform: d.me.platform, format: 'Crowd POV', title: x.title }); setBusy(false); if (r.error) return toast(r.error, true); setLink(`${origin}/${d.me.slug}/${r.link.path}`); reload(); };
  return (
    <section className="pop relative isolate overflow-hidden rounded-[30px]" data-world={ev.world}><img src={photo(EVENT_MEDIA[ev.id].p)} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/.9),rgb(0_0_0/.5))]" /><div className="p-6 md:p-9"><p className="live gap-2.5 text-[15px] font-medium text-white/85">{ago(x.at, d.now)}</p><h2 className="big mt-3 max-w-[15em] text-[clamp(2.2rem,4.6vw,3.6rem)]">{x.title}</h2><p className="mt-3 max-w-[38rem] text-[17.500px]">{x.text}</p>
      {!link ? <button type="button" className="btn mt-6" disabled={busy} onClick={go}>{t('postit')}</button> : <div className="pop mt-6 max-w-[640px] space-y-3"><Line label={t('first')} text={k.hooks[2].text} /><Line label={t('caption')} text={k.caption} /></div>}</div></section>
  );
}
export function Line({ label, text }: { label: string; text: string }) { const { t } = useMe(); return <div className="flex items-start gap-4 rounded-2xl bg-white/[.09] p-4 backdrop-blur-xl"><div className="min-w-0 flex-1"><p className="text-[13.500px] text-white/65">{label}</p><p className="mt-0.5 break-words text-[16.500px] leading-snug">{text}</p></div><Copy text={text} label={t('copy')} done={t('copied')} className="btn white xs !min-h-[38px] !px-4" /></div>; }
