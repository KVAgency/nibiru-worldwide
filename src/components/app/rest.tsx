'use client';
import { town } from '@/lib/towns';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Count, Face, Flag, Icon, LangPick, Poster } from '@/components/ui';
import { Pass } from '@/components/pass';
import { Seg, Sheet, Switch, toast } from '@/components/hq/bits';
import { Disc } from '@/components/hq/content';
import { Courtesy, Player } from '@/components/song';
import { ACCENT, CITY_GOAL, INVITE, PHOTO, WORLDS, levelFor, runsOf, type World } from '@/lib/brand';
import { fitScore } from '@/lib/score';
import { Score } from '@/components/score';
import { MISSIONS } from '@/lib/content';
import { countryName } from '@/lib/geo';
import { missionText, tickets } from '@/lib/app-words';
import { num, tr } from '@/lib/i18n';
import { passWords } from '@/lib/site';
import { photo } from '@/lib/media';
import { avatar, save } from '@/lib/render';
import { pushOff, pushOn, pushState } from '@/lib/push-web';
import { Qr, Top, share } from './make';
import { passEv, useMe } from './shell';

const PIC: Record<string, string> = { first: 'crowd', idea1: 'night', avatar: 'people', friend2: 'flag', song1: 'sunset', trip: 'promenade', kdance: 'kpop', duo: 'couple', cost: 'food' };
/** One mission, on the picture of what it asks for. */
export function MissionCard({ m, className = '' }: { m: any; className?: string }) {
  const { lang, t, e, act, go, make, reload } = useMe(), [a, b] = missionText(lang, m, MISSIONS.find(x => x.id === m.id)?.title), gift = m.eur ? `+${e(m.eur)}` : `+${tickets(lang, m.tickets)}`;
  const run = () => (m.id === 'idea1' ? go('home') : m.go === 'links' ? make() : go({ songs: 'songs', invite: 'friends', avatar: 'profile' }[m.go as 'songs']!)), fin = async () => { const r = await act('mission', { id: m.id }); if (r.error) return toast(r.error, true); toast(gift); reload(); };
  return <article className={`relative isolate flex min-h-[330px] flex-col justify-end overflow-hidden rounded-[26px] p-6 pt-[78px] ${m.done ? 'opacity-60' : ''} ${className}`}><img src={photo(PIC[m.id] ?? 'crowd')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/65 to-black/10" /><div className="absolute inset-x-5 top-5 flex justify-between"><span className="tag !bg-black/65 backdrop-blur">{t(m.every === 'This week' ? 'week' : 'month')}</span><span className="rounded-full bg-a px-3 text-[15.500px] font-bold text-on">{gift}</span></div><h2 className="text-[22px] font-semibold leading-tight tracking-tight">{a}</h2><p className="mt-1.5 text-[15.500px] leading-snug text-white/80">{b}</p><div className="mt-5 flex gap-2.5">{m.done ? <span className="flex items-center gap-2 text-[16px] font-semibold text-a"><Icon n="check" />{t('done')}</span> : <><button type="button" className="btn s !min-h-11 flex-1" onClick={run}>{t('start')}</button>{!['first', 'idea1', 'song1', 'friend2'].includes(m.id) && <button type="button" className="btn ghost s !min-h-11" onClick={fin}>{t('ididit')}</button>}</>}</div></article>;
}
export function Missions() {
  const { d, t } = useMe(), open = d.missions.filter((m: any) => !m.done).length;
  return <div><Top id="missions"><span className="text-[17px] text-soft"><b className="tab text-text">{d.missions.length - open}</b> / {d.missions.length} {t('done').toLowerCase()}</span></Top><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{[...d.missions].sort((x: any, y: any) => +x.done - +y.done).map((m: any) => <MissionCard key={m.id} m={m} />)}</div></div>;
}

export function LineUp() {
  const { d, lang, t } = useMe(), [b, setB] = useState<'city' | 'cc' | 'eu' | 'world'>('city'), perks = passWords(lang)[3], name = { city: town(d.me.cityName, lang), cc: countryName(d.me.cc, lang), eu: t('europe'), world: t('world') }, r = d.rank[b], rows = d.boards[b].map((x: any) => ({ ...x, real: false, me: x.code === d.me.code }));
  return (
    <div><Top id="lineup"><Seg label={t('lineup')} value={b} set={setB} items={(['city', 'cc', 'eu', 'world'] as const).map(k => [k, k === 'cc' ? <><Flag cc={d.me.cc} w={20} /><span className="hidden md:inline">{name.cc}</span></> : name[k]])} /></Top>
      <section className="relative isolate overflow-hidden rounded-[30px] px-5 py-9 md:px-12 md:py-14"><img src={photo(b === 'city' ? 'night' : b === 'cc' ? 'aerial' : b === 'eu' ? 'fireworks' : 'nebpink')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-black/60" /><p className="mb-7 text-center text-[18px] font-semibold">{name[b]} 2027</p><Poster key={b} rows={rows} plan={b === 'city' ? [1, 2, 3, 4, 5, 5] : [1, 2, 3, 4, 5, 6, 7]} className="mx-auto max-w-[860px]" /></section>
      <p className="mt-5 text-center text-[20px] font-semibold">{t('youare', { n: num(r.rank, lang), of: num(r.of, lang) })}</p>
      <h2 className="big mt-12 text-[34px]">{t('prizes')}</h2><div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{([['city', 2], ['cc', 3], ['eu', 4], ['world', 5]] as const).map(([k, l]) => <div key={k} className="panel flex items-center gap-4 p-5"><span className="big grid size-[54px] shrink-0 place-items-center rounded-2xl text-[26px] text-black" style={{ background: `linear-gradient(135deg, ${['#14ff2c,#0aa51c', '#f5f7fa,#9da3ab', '#ffe9a6,#c98d2b', '#ff9de6,#7fe3ff'][l - 2]})` }}>1</span><div><b className="text-[16.500px] font-semibold">{name[k]}</b><p className="text-[14.500px] leading-snug text-soft">{perks[l - 1]}</p></div></div>)}</div></div>
  );
}

export function SongCard({ x }: { x: any }) {
  const { d, t, e, make } = useMe();
  return <article className="panel p-5 only:lg:col-span-2 md:p-6"><div className="flex items-center gap-5"><Disc id={x.id} className="!w-[128px] shrink-0" /><div className="min-w-0"><h2 className="text-[25px] font-semibold leading-tight tracking-tight">{x.title}</h2><p className="mt-1 flex flex-wrap items-center gap-2 text-[15.500px] text-soft">{x.artist}{!x.apple && <span className="tag">{tr(d.lang, 'newart')}</span>}</p><p className="mt-3 text-[20px] font-semibold text-a">{t(x.perVideo ? 'pervideo' : 'per1000', { x: e(x.pay) })}</p></div></div><Player id={x.sound ? `a-${x.id}` : x.id} label={tr(d.lang, 'listen')} stop={tr(d.lang, 'stop')} className="mt-5" />{x.apple && <Courtesy href={x.apple} />}<button type="button" className="btn ghost mt-4 w-full" onClick={() => make({ to: 'song:' + x.id, title: x.title })}><Icon n="link" s={18} />{t('make')}</button></article>;
}
export function Songs() {
  const { d, t } = useMe();
  return <div data-world="gr"><Top id="songs" /><div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{d.songs.map((x: any) => <SongCard key={x.id} x={x} />)}</div>{d.locked.length > 0 && <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{d.locked.map((x: any) => <div key={x.id} className="flex items-center gap-4 rounded-[22px] bg-white/[.035] p-3.5"><Disc id={x.id} className="!w-[74px] shrink-0 opacity-60" /><div className="min-w-0"><h2 className="truncate text-[17px] font-semibold">{x.title}</h2><p className="mt-1 flex flex-wrap items-center gap-1.5 text-[14px] text-soft">{t('openin')} {(x.cc ?? []).map((k: string) => <Flag key={k} cc={k} w={19} />)}</p></div></div>)}</div>}</div>;
}

export function Friends() {
  const { d, lang, t, e, origin } = useMe(), url = `${origin}/${d.me.slug}/invite`, left = Math.max(0, CITY_GOAL - d.here), [qr, setQr] = useState(false);
  return (
    <div><Top id="friends" />
      <section className="relative isolate overflow-hidden rounded-[30px] p-6 md:p-10"><img src={photo('flag')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(0_0_0/.9),rgb(0_0_0/.35))]" /><h2 className="big max-w-[9em] text-[clamp(2.4rem,5vw,4.2rem)]">{t('invite')}</h2><p className="mt-4 max-w-[32rem] text-[18px] leading-relaxed">{t('invd')}</p><div className="mt-7 flex flex-wrap gap-3"><Copy text={url} label={<><Icon n="copy" s={18} />{t('copy')}</>} done={t('copied')} className="btn" /><button type="button" className="btn ghost" onClick={() => share(url, 'NIBIRU Worldwide', toast, t('copied'))}><Icon n="send" s={18} />{t('share')}</button><button type="button" className="btn ghost !px-4" aria-label="QR" onClick={() => setQr(!qr)}><Icon n="qr" /></button></div>{qr && <div className="mt-5 w-fit rounded-3xl bg-black/70"><Qr url={url} name={`invite-${d.me.code}`} /></div>}</section>
      <div className="mt-6 grid gap-5 md:grid-cols-2"><section className="panel p-6"><h2 className="flex items-center gap-2.5 text-[18px] font-semibold"><Flag cc={d.me.cc} />{town(d.me.cityName, lang)}</h2><p className="mt-1 text-[16px] text-soft">{left ? tr(lang, 'left', { n: left, city: town(d.me.cityName, lang) }) : tr(lang, 'full', { city: town(d.me.cityName, lang) })}</p><div className="mt-5 grid grid-cols-10 gap-1.5">{Array.from({ length: CITY_GOAL }, (_, i) => <i key={i} className="aspect-[3/4.4] rounded-md" style={{ background: i < d.here ? 'var(--a)' : 'rgb(255 255 255/.08)', boxShadow: i < d.here ? '0 0 18px -4px var(--a)' : 'inset 0 0 0 1px rgb(255 255 255/.12)' }} />)}</div></section>
        <section className="panel p-6"><h2 className="text-[18px] font-semibold">{t('friends')} <span className="tab text-soft">{d.friends.length}</span></h2>{d.friends.length > 0 && <div className="rows mt-2">{d.friends.slice(0, 8).map((f: any, i: number) => <div key={i} className="flex items-center gap-3.5 py-3"><Face name={f.name} s={38} /><span className="min-w-0 flex-1"><b className="block truncate text-[16px] font-semibold">{f.name}</b><span className="flex items-center gap-1.5 text-[14px] text-soft"><Flag cc={f.cc} w={16} />{town(f.city, lang)}</span></span>{f.sold >= INVITE.after ? <b className="text-[17px] text-a">+{e(INVITE.eur)}</b> : <span className="tab text-[15px] text-soft">{f.sold}/{INVITE.after}</span>}</div>)}</div>}</section></div></div>
  );
}

export function Wallet() {
  const { d, t, e } = useMe(), m = d.money, rows = ([['tickets', m.by.tickets], ['ideas', m.by.ideas], ['songs', m.by.songs], ['friends', m.by.friends], ['missions', m.by.missions]] as const).filter(([, v]) => v > 0), max = Math.max(1, ...rows.map(r => r[1])), two = (x: number) => e(Math.round(x * 100) / 100);
  return (
    <div><Top id="wallet" />
      <section className="relative isolate overflow-hidden rounded-[30px] p-6 md:p-10"><img src={photo('galfire')} alt="" className="absolute inset-0 -z-20 size-full object-cover" /><i className="absolute inset-0 -z-10 bg-black/65" /><p className="text-[17px] text-white/80">{t('tobe')}</p><p className="big mt-1 text-[clamp(4rem,11vw,8.4rem)] leading-[0.92] text-a"><Count n={m.due} f={two} /></p>{m.ok && <span className="tag good mt-4 !h-8 !px-3.5 !text-[14.500px]">{t('approved')}</span>}<dl className="mt-7 flex gap-12">{([[m.earned, t('earned')], [m.paid, t('paid')]] as const).map(([v, k]) => <div key={k}><dd className="text-[25px] font-semibold"><Count n={v} f={two} /></dd><dt className="text-[15px] text-white/75">{k}</dt></div>)}</dl></section>
      <section className="panel mt-5 p-6"><div className="space-y-4">{rows.map(([k, v]) => <div key={k} className="grid grid-cols-[96px_1fr_auto] items-center gap-4 text-[16px] md:grid-cols-[130px_1fr_auto]"><span>{t(k)}</span><span className="h-3"><i className="block h-full rounded-r-[5px] bg-a transition-[width] duration-700" style={{ width: `${Math.max(1, (v / max) * 100)}%` }} /></span><b className="tab font-semibold">{two(v)}</b></div>)}</div></section>
    </div>
  );
}

export function Profile() {
  const { d, lang, t, act, as, origin, reload } = useMe(), lv = levelFor(d.me.tickets), fit = fitScore(d.me), cv = useRef<HTMLCanvasElement>(null), [file, setFile] = useState<ImageBitmap | null>(null), [w, setW] = useState<World>('bp'), [push, setPush] = useState(false), [busy, setBusy] = useState(false), [qr, setQr] = useState(''), [sure, setSure] = useState(false);
  useEffect(() => { pushState().then(setPush); }, []); useEffect(() => { const u = PHOTO[d.me.name]; if (u) fetch(u).then(r => r.blob()).then(createImageBitmap).then(setFile).catch(() => {}); }, [d.me.name]); useEffect(() => { if (cv.current) avatar(cv.current, file, d.me.name, WORLDS[w], ACCENT[w]); }, [file, w, d.me.name]);
  const down = () => cv.current?.toBlob(async b => { if (!b) return; save(b, `profile-${w}.png`); await act('mission', { id: 'avatar' }); reload(); }), flip = async (v: boolean) => { setBusy(true); const r = v ? await pushOn({ code: d.me.code, as }) : await pushOff(); setBusy(false); if (r) toast(r, true); else setPush(v); }, login = `${origin}/app?k=${d.login}`;
  return (
    <div><Top id="profile" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="panel p-6 md:p-8"><h2 className="text-[21px] font-semibold">{t('picture')}</h2><canvas ref={cv} width={900} height={900} className="mx-auto mt-5 w-full max-w-[330px] rounded-full" /><div className="mt-6 flex flex-wrap justify-center gap-2">{(['bp', 'nb', 'gr'] as World[]).map(x => <button key={x} type="button" aria-pressed={w === x} onClick={() => setW(x)} className="chip">{WORLDS[x]}</button>)}</div><div className="mt-5 flex flex-wrap justify-center gap-3"><label className="btn ghost cursor-pointer">{t('choose')}<input type="file" accept="image/*" className="sr-only" onChange={async ev => { const f = ev.target.files?.[0]; if (f) setFile(await createImageBitmap(f)); }} /></label><button type="button" className="btn" onClick={down}><Icon n="down" s={18} />{t('save')}</button></div></section>
        <div className="space-y-5"><section className="panel flex items-center gap-6 p-6"><Pass name={d.me.name} city={d.me.city} spot={Math.min(10, d.rank.city.rank)} code={d.me.code} level={lv.n} ev={passEv(d.me)} runs={runsOf(d.me)} lang={lang} w={112} strap={false} /><div className="min-w-0"><h2 className="text-[23px] font-semibold tracking-tight">{d.me.name}</h2><p className="mt-1 text-[16px] text-soft">{lv.name}</p><p className="mt-3 font-code text-[19px]">{d.me.code}</p><Copy text={`${origin}/${d.me.slug}`} label={<><Icon n="copy" s={15} />{t('copy')}</>} done={t('copied')} className="btn ghost s mt-3" /></div></section>
          <section className="panel p-6"><Switch on={push} set={v => !busy && flip(v)} label={t('notif')} /><p className="mt-1 text-[15px] text-soft">{t('notifd')}</p></section>
          <Score lang={lang} total={fit.total} parts={fit.parts} />
          <section className="panel flex items-center justify-between gap-4 p-6"><span className="text-[16px] font-medium">{t('other')}</span><button type="button" className="btn ghost s !min-h-11" disabled={!d.login} onClick={async () => setQr(await QRCode.toDataURL(login, { margin: 1, width: 640 }))}><Icon n="qr" s={17} />QR</button></section>
          <section className="panel flex items-center justify-between gap-4 p-6"><LangPick lang={lang} /><button type="button" className="btn ghost s !min-h-11" onClick={async () => { await act('signout'); location.href = '/app'; }}>{t('signout')}</button></section>
          {!as && <button type="button" className="w-full py-2 text-[15px] text-dim hover:text-[#ff8f8f]" onClick={() => setSure(true)}>{t('leave')}</button>}</div>
      </div>
      <Sheet open={!!qr} onClose={() => setQr('')} label={t('other')} w={420}><div className="p-7 text-center"><h2 className="text-[21px] font-semibold">{t('other')}</h2><img src={qr || undefined} alt="QR" className="mx-auto mt-5 w-full max-w-[280px] rounded-3xl" /><Copy text={login} label={t('copy')} done={t('copied')} className="btn ghost mt-5 w-full" /></div></Sheet>
      <Sheet open={sure} onClose={() => setSure(false)} label={t('leave')} w={460}><div className="p-7"><h2 className="text-[23px] font-semibold">{t('leave')}</h2><p className="mt-2 text-[16.500px] text-soft">{t('leaved')}</p><div className="mt-6 flex gap-2.5"><button type="button" className="btn danger" onClick={async () => { const r = await act('leave'); if (r.error) toast(r.error, true); else location.href = '/'; }}>{t('leave')}</button><button type="button" className="btn ghost" onClick={() => setSure(false)}>{t('close')}</button></div></div></Sheet>
    </div>
  );
}
