'use client';
import { useState } from 'react';
import { Count, Copy, Film, Flag, Icon, ago } from '@/components/ui';
import { Pass } from '@/components/pass';
import { toast } from '@/components/hq/bits';
import { Disc, TONE } from '@/components/hq/content';
import { AD, eventById, levelFor, nextLevel } from '@/lib/brand';
import { countryName } from '@/lib/geo';
import { EVENT_MEDIA, cover, photo } from '@/lib/media';
import { tickets } from '@/lib/app-words';
import { dates, kit, num } from '@/lib/i18n';
import { passWords } from '@/lib/site';
import { save, storyCard } from '@/lib/render';
import { MissionCard } from './rest';
import { useMe } from './shell';

export function Home() {
  const { d, lang, t, e, go, make } = useMe(), m = d.me, lv = levelFor(m.tickets), nx = nextLevel(m.tickets), media = EVENT_MEDIA[m.ev], p = nx ? (m.tickets - lv.at) / (nx.at - lv.at) : 1, perks = passWords(lang)[3], task = d.missions.find((x: any) => !x.done);
  return (
    <div className="space-y-5 md:space-y-6">
      {m.status === 'check' && <p className="rounded-2xl bg-warn/15 px-5 py-3.5 text-[15.500px] text-[#ffcb6b]">{t('waiting')}</p>}
      {d.won.filter((w: any) => w.status === 'asked').map((w: any) => <Won key={w.id} w={w} />)}
      {d.collab && !d.collab.said && <Together />}
      <section className="relative isolate overflow-hidden rounded-[30px]">
        {media.v ? <Film src={media.v} className="absolute inset-0 -z-20 size-full" /> : <img src={photo(media.p)} alt="" className="zoom absolute inset-0 -z-20 size-full object-cover" />}<i className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.45),rgb(0_0_0/.88))] md:bg-[linear-gradient(90deg,rgb(0_0_0/.35),rgb(0_0_0/.78)_55%)]" />
        <div className="grid items-center gap-x-12 gap-y-7 p-5 pb-7 md:grid-cols-[auto_minmax(0,1fr)] md:p-10"><div className="mx-auto pt-1"><Pass name={m.name} city={m.city} spot={Math.min(10, d.rank.city.rank)} code={m.code} level={lv.n} lang={lang} w="min(52vw, 268px)" strap={false} /></div>
          <div><p className="text-[16px] text-white/75">{t('earned')}</p><p className="big text-[clamp(4rem,9.5vw,7.6rem)] leading-[0.92] text-a"><Count n={m.earned} f={x => e(Math.round(x * 100) / 100)} /></p>
            <dl className="mt-4 flex gap-9">{([[m.sold, t('tickets')], [m.clicks, t('clicks')]] as const).map(([v, k]) => <div key={k}><dd className="text-[26px] font-semibold leading-tight"><Count n={v} f={x => num(x, lang)} /></dd><dt className="text-[15px] text-white/75">{k}</dt></div>)}</dl>
            <div className="mt-7"><div className="flex items-end justify-between gap-4 text-[15.500px]"><b className="font-semibold">{lv.name}, {lv.pct}%</b>{nx && <span className="text-right text-white/85">{t('tonext', { level: nx.name, x: tickets(lang, nx.at - m.tickets) })}</span>}</div><div className="mt-2.5 h-3 overflow-hidden rounded-full bg-white/15"><i className="block h-full rounded-full bg-a transition-[width] duration-1000" style={{ width: `${Math.max(3, p * 100)}%` }} /></div>{nx && <p className="mt-2.5 text-[14.500px] text-white/75">{nx.pct}%. {perks[nx.n - 1]}</p>}</div>
            <div className="mt-7 flex flex-wrap gap-3"><button type="button" className="btn flex-1 md:flex-none" onClick={() => make()}><Icon n="plus" s={19} />{t('newlink')}</button><button type="button" className="btn ghost flex-1 md:flex-none" onClick={() => go('library')}><Icon n="film" s={19} />{t('makevid')}</button></div>
          </div></div>
      </section>
      {d.won.filter((w: any) => w.status !== 'asked').map((w: any) => <Won key={w.id} w={w} />)}
      {d.collab?.said && <Together />}
      {d.drop && <Drop />}
      {d.mails.slice(0, 2).map((x: any) => <section key={x.id} className="panel flex items-start gap-4 p-5"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/[.08]"><Icon n="mail" /></span><div><h2 className="text-[14.500px] text-soft">{t('team')}, {ago(x.at, d.now)}</h2><p className="mt-0.5 text-[17px] leading-snug">{x.body}</p></div></section>)}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        {task && <MissionCard m={task} className="md:!min-h-0" />}
        <section className="panel p-6"><h2 className="text-[15px] text-soft">{t('sales')}</h2>{!d.sales.length ? <p className="mt-2 text-[18px] leading-snug">{t('nosales')}</p> : <div className="rows mt-1">{d.sales.slice(0, 5).map((s: any) => <div key={s.id} className="flex items-center gap-3.5 py-3"><Flag cc={s.cc} w={26} /><span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-[16px] font-semibold">{s.qty} × {eventById(s.ev).name}</b><span className="text-[14px] text-soft">{countryName(s.cc)}, {ago(s.at, d.now)}</span></span><b className="tab text-[18px] font-semibold text-a">+{e(s.paid)}</b></div>)}</div>}</section>
      </div>
      <p className="px-1 text-[13.500px] text-dim">Rates and gifts are drafts for the organiser. Hackstage prototype by Alex and Darius.</p>
    </div>
  );
}
/** The team found a winner. One tap gives the ad rights; the creator watches their own ad earn. */
function Won({ w }: { w: any }) {
  const { d, lang, t, e, act, reload, origin } = useMe(), [busy, setBusy] = useState(false), say = async (yes: boolean) => { setBusy(true); const r = await act('answer', { id: w.id, yes }); setBusy(false); if (r.error) toast(r.error, true); else reload(); };
  const card = async () => save(await storyCard({ big: t('won'), top: d.me.name, line: w.hook, code: d.me.code, link: `${origin.replace(/^https?:\/\//, '')}/c/${d.me.code}`, pic: cover(w.media), accent: '#14ff2c' }), 'my-video-won.png');
  return (
    <section className="pop relative isolate overflow-hidden rounded-[30px] bg-[#08110a] shadow-[inset_0_0_0_1.500px_rgb(var(--aglow)/.5),0_0_90px_-30px_rgb(var(--aglow)/.6)]"><div className="grid gap-x-9 gap-y-6 p-5 md:grid-cols-[168px_minmax(0,1fr)] md:p-7"><div className="relative mx-auto aspect-[9/14] w-[150px] overflow-hidden rounded-[20px] md:w-full">{w.media.v ? <Film src={w.media.v} className="absolute inset-0 size-full" /> : <img src={photo(w.media.p)} alt="" className="zoom absolute inset-0 size-full object-cover" />}<span className="absolute left-3 top-3 rounded-full bg-a px-3 text-[16px] font-bold text-on">{w.times.toFixed(1)}×</span><b className="absolute inset-x-3 bottom-3 text-[14px] font-semibold leading-tight [text-shadow:0_1px_8px_#000]">{w.hook}</b></div>
      <div className="self-center text-center md:text-left"><h2 className="big text-[clamp(2.6rem,5.4vw,4.2rem)]">{w.ad && !w.ad.stopped ? t('running', { n: w.ad.langs }) : t('won')}</h2>
        {w.status === 'asked' ? <><p className="mt-4 max-w-[36rem] text-[18px] leading-relaxed">{t('wond', { fee: AD.fee, pct: AD.pct })}</p><div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start"><button type="button" className="btn !min-h-[56px] !px-9 !text-[18px]" disabled={busy} onClick={() => say(true)}>{t('yesrun')}</button><button type="button" className="btn ghost !min-h-[56px]" disabled={busy} onClick={() => say(false)}>{t('nothx')}</button></div></>
          : w.ad ? <><dl className="mt-5 flex flex-wrap justify-center gap-x-10 gap-y-4 md:justify-start">{([[<Count key="a" n={w.ad.creator} f={x => e(Math.round(x))} />, t('earned')], [<Count key="b" n={w.ad.tickets} />, t('tickets')], [<Count key="c" n={w.ad.seen} f={x => num(x, lang)} />, t('ads')]] as [React.ReactNode, string][]).map(([v, k]) => <div key={k}><dd className="big text-[42px] text-a">{v}</dd><dt className="mt-1 text-[15px] text-white/75">{k}</dt></div>)}</dl><button type="button" className="btn ghost s mt-6" onClick={card}><Icon n="down" s={17} />{t('story')}</button></>
            : <><p className="mt-4 text-[18px]">{t('thanksad')}</p><button type="button" className="btn ghost s mt-5" onClick={card}><Icon n="down" s={17} />{t('story')}</button></>}</div></div></section>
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
/** The campaign of the day: news, text and link, ready to post. */
function Drop() {
  const { d, lang, t, origin, act, reload } = useMe(), x = d.drop, ev = eventById(x.ev), [link, setLink] = useState(''), [busy, setBusy] = useState(false), url = link || `${origin}/c/${d.me.code}?ev=${ev.id}`, k = kit(lang, { city: d.me.cityName, event: ev.name, dates: dates(lang, ev.from, ev.to), link: url }), go = async () => { setBusy(true); const r = await act('link', { to: ev.id, platform: d.me.platform, format: 'Crowd POV', title: x.title }); setBusy(false); if (r.error) return toast(r.error, true); setLink(`${origin}/l/${r.link.slug}`); reload(); };
  return (
    <section className="pop relative isolate overflow-hidden rounded-[30px]" data-world={ev.world}><img src={photo(EVENT_MEDIA[ev.id].p)} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/.9),rgb(0_0_0/.5))]" /><div className="p-6 md:p-9"><p className="live gap-2.5 text-[15px] font-medium text-white/85">{ago(x.at, d.now)}</p><h2 className="big mt-3 max-w-[15em] text-[clamp(2.2rem,4.6vw,3.6rem)]">{x.title}</h2><p className="mt-3 max-w-[38rem] text-[17.500px]">{x.text}</p>
      {!link ? <button type="button" className="btn mt-6" disabled={busy} onClick={go}>{t('postit')}</button> : <div className="pop mt-6 max-w-[640px] space-y-3"><Line label={t('first')} text={k.hooks[2].text} /><Line label={t('caption')} text={k.caption} /></div>}</div></section>
  );
}
export function Line({ label, text }: { label: string; text: string }) { const { t } = useMe(); return <div className="flex items-start gap-4 rounded-2xl bg-white/[.09] p-4 backdrop-blur-xl"><div className="min-w-0 flex-1"><p className="text-[13.500px] text-white/65">{label}</p><p className="mt-0.5 break-words text-[16.500px] leading-snug">{text}</p></div><Copy text={text} label={t('copy')} done={t('copied')} className="btn white xs !min-h-[38px] !px-4" /></div>; }
