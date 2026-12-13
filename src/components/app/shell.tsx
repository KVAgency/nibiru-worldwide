'use client';
import { town } from '@/lib/towns';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Face, Flag, Icon, LangPick, act, useLive } from '@/components/ui';
import { Pass } from '@/components/pass';
import { Toasts, Wait, toast } from '@/components/hq/bits';
import { LEVELS, PHOTO, eventById, levelFor, runsOf, LEVEL_COLOR, seat } from '@/lib/brand';
import { LANGS, countryName, type Lang } from '@/lib/geo';
import { aw, type AppKey } from '@/lib/app-words';
import { eur, share, tr } from '@/lib/i18n';
import { passWords } from '@/lib/site';
import { photo } from '@/lib/media';
import { save, storyCard } from '@/lib/render';
import { Home } from './home';
import { Links, NewLink } from './make';
import { Leaderboard } from './leaderboard';
import { Friends, Missions, Profile, Songs, Wallet } from './rest';
import { Welcome } from './welcome';

export type Ctx = { d: any; lang: Lang; as: string; origin: string; t: (k: AppKey, v?: Record<string, string | number>) => string; e: (n: number) => string; go: (id: string) => void; act: (type: string, data?: object) => Promise<any>; reload: () => void; make: (x?: Partial<Draft>) => void };
export type Draft = { to: string; format: string; platform: string; title: string; from: string };
/** What the pass stands for: the creator's event, or the label for people who only push songs. */
export const passEv = (m: { ev: string; doors: string[] }) => (m.doors[0] === 'songs' ? 'gr' : m.ev);
const C = createContext<Ctx>(null!); export const useMe = () => useContext(C);
const NAV: [AppKey, string][] = [['home', 'home'], ['links', 'link'], ['missions', 'flag'], ['lineup', 'trophy'], ['songs', 'music'], ['friends', 'users'], ['wallet', 'wallet'], ['profile', 'user']];
const VIEW: Record<string, React.ComponentType> = { home: Home, links: Links, missions: Missions, lineup: Leaderboard, songs: Songs, friends: Friends, wallet: Wallet, profile: Profile };
/** Two soft notes: a sale sounds like something. */
export function ding(up = true) { try { const c = new AudioContext(), g = c.createGain(); g.connect(c.destination); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.exponentialRampToValueAtTime(0.22, c.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.9); (up ? [880, 1318.5] : [660, 880]).forEach((f, i) => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); o.start(c.currentTime + i * 0.11); o.stop(c.currentTime + 0.9); }); setTimeout(() => c.close(), 1200); } catch { /* sound is a bonus */ } }

export function App({ lang: l0, origin }: { lang: Lang; origin: string }) {
  const q = useSearchParams(), as = q.get('as') ?? '', k = q.get('k') ?? '', path = usePathname(), section = VIEW[path.split('/')[2]] ? path.split('/')[2] : 'home', [ready, setReady] = useState(!k), [bad, setBad] = useState(''), [menu, setMenu] = useState(false), [draft, setDraft] = useState<Partial<Draft> | null>(null), [up, setUp] = useState(0), [sale, setSale] = useState<any>(null), [read, setRead] = useState(''), [hi, setHi] = useState(false);
  useEffect(() => { if (!k) return; act('login', { k }).then(r => { if (r.error) setBad(r.error); else history.replaceState(null, '', '/app'); setReady(true); }); }, [k]);
  useEffect(() => { if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {}); }, []);
  const { data: d, error, reload } = useLive<any>(ready ? `/api/me${as ? `?as=${encodeURIComponent(as)}` : ''}` : null, 2500), lang = (LANGS.includes(d?.lang) ? d.lang : l0) as Lang, seen = useRef<{ sale: string; level: number } | null>(null);
  useEffect(() => {
    if (!d) return; const now = { sale: d.sales[0]?.id ?? '', level: d.level as number }, was = seen.current; seen.current = now; if (!was) { const key = `ww-level-${d.me.code}`, last = +(localStorage.getItem(key) ?? 0); if (d.level > last && Date.now() - d.level < 864e5 && last) setUp(d.level); localStorage.setItem(key, String(d.level || 1)); return; }
    if (now.sale && now.sale !== was.sale) { setSale(d.sales[0]); ding(); setTimeout(() => setSale(null), 6500); }
    if (now.level > was.level) { setUp(now.level); localStorage.setItem(`ww-level-${d.me.code}`, String(now.level)); }
  }, [d]);
  useEffect(() => { if (!d) return; const key = `ww-read-${d.me.code}`, now = `${d.drop?.id ?? ''}|${d.ideas[0]?.id ?? ''}${d.mine[0]?.id ?? ''}|${d.mails[0]?.id ?? ''}`; if (section === 'home') localStorage.setItem(key, now); setRead(localStorage.getItem(key) ?? ''); }, [d, section]);
  const go = useCallback((id: string) => { history.pushState(null, '', `/app${id === 'home' ? '' : '/' + id}${as ? `?as=${as}` : ''}`); setMenu(false); scrollTo(0, 0); }, [as]);
  const ctx = useMemo<Ctx>(() => ({ d, lang, as, origin, t: (a, v) => aw(lang, a, v), e: n => eur(n, lang), go, act: (type, data = {}) => act(type, as ? { ...data, as } : data), reload, make: (x = {}) => setDraft(x) }), [d, lang, as, origin, go, reload]);
  if (bad || (ready && !d && error && error !== 'No connection. Showing the last numbers.')) return <Out text={bad} lang={l0} />;
  if (!d) return <div className="mx-auto max-w-[1100px] px-5 pt-24"><Wait h={560} /></div>;
  const View = VIEW[section], lv = levelFor(d.me.tickets), world = d.me.doors[0] === 'songs' ? 'gr' : eventById(d.me.ev).world, fresh = `${d.drop?.id ?? ''}|${d.ideas[0]?.id ?? ''}${d.mine[0]?.id ?? ''}|${d.mails[0]?.id ?? ''}`, news = fresh !== read ? 1 : 0;
  const item = ([id, icon]: [AppKey, string]) => <a key={id} href={`/app${id === 'home' ? '' : '/' + id}${as ? `?as=${as}` : ''}`} onClick={ev => { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); go(id); }} aria-current={id === section ? 'page' : undefined} className="flex min-h-[46px] items-center gap-3.5 rounded-xl px-3.5 text-[16px] font-medium text-soft transition-colors hover:bg-white/[.05] hover:text-white aria-[current]:bg-white/[.09] aria-[current]:text-white"><Icon n={icon} className={id === section ? 'text-a' : ''} />{aw(lang, id)}{id === 'home' && news > 0 && <i className="ml-auto size-2 rounded-full bg-a" />}</a>;
  return (
    <C.Provider value={ctx}>
      <div lang={lang} data-world={world === 'gr' ? 'gr' : section === 'songs' ? 'gr' : world} className="min-h-dvh md:pl-[256px]">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[256px] flex-col overflow-y-auto border-r border-edge bg-black px-4 pb-5 pt-6 md:flex"><a href="/" className="mb-6 flex items-center gap-2 px-2"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[17px]" /><span className="big mt-px text-[19px] tracking-normal text-a">Worldwide</span></a><button type="button" onClick={() => go('profile')} className="mb-6 flex items-center gap-3.5 rounded-2xl bg-white/[.04] p-3 text-left hover:bg-white/[.07]"><span className="pointer-events-none -my-1 shrink-0"><Pass name={d.me.name} city={d.me.city} spot={d.rank.city.rank} code={d.me.code} level={lv.n} ev={passEv(d.me)} lang={lang} w={58} strap={false} tilt={false} /></span><span className="min-w-0"><b className="block truncate text-[16px] font-semibold">{d.me.name}</b><span className="block text-[14px] text-soft">{lv.name}</span></span></button><nav aria-label="App" className="space-y-0.5">{NAV.map(item)}</nav><button type="button" className="btn mt-6" onClick={() => setDraft({})}><Icon n="plus" s={18} />{aw(lang, 'newlink')}</button><div className="mt-auto pt-6"><LangPick lang={lang} className="w-full" /></div></aside>
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between bg-black/80 px-4 backdrop-blur-xl md:hidden"><a href="/" className="flex items-center gap-2"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[15px]" /><span className="big mt-px text-[17px] tracking-normal text-a">Worldwide</span></a><button type="button" onClick={() => go('wallet')} className="tab rounded-full bg-white/[.09] px-4 py-1.5 text-[15.500px] font-semibold">{eur(d.me.earned, lang)}</button></header>
        <main className="mx-auto max-w-[1180px] px-4 pb-36 pt-1 md:px-10 md:pb-20 md:pt-9">{d.acting && <p className="mb-5 flex items-center justify-between gap-4 text-[14px] text-dim"><span>{tr(lang, 'sample')}</span><a href="/hq" className="font-medium text-soft hover:text-white">{lang === 'ro' ? 'Echipa' : 'Team view'}</a></p>}<View key={section} /></main>
        <nav aria-label="Main" className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 items-center rounded-[26px] p-1.5 md:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>{([['home', 'home'], ['links', 'link'], ['', ''], ['songs', 'music'], ['more', 'menu']] as [AppKey | '', string][]).map(([id, icon]) => (id ? <button key={id} type="button" onClick={() => (id === 'more' ? setMenu(true) : go(id))} aria-current={id === section ? 'page' : undefined} className="relative grid min-h-[54px] place-items-center rounded-[20px] text-[12px] font-medium text-soft aria-[current]:bg-white/[.1] aria-[current]:text-white"><Icon n={icon} s={22} />{aw(lang, id)}{id === 'home' && news > 0 && <i className="absolute right-4 top-2 size-2 rounded-full bg-a" />}</button> : <button key="plus" type="button" aria-label={aw(lang, 'newlink')} onClick={() => setDraft({})} className="btn mx-auto !size-[54px] !min-h-0 !rounded-[20px] !p-0"><Icon n="plus" s={26} /></button>))}</nav>
        {menu && <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-black px-5 pb-8 pt-4 md:hidden"><div className="mb-4 flex items-center justify-between"><LangPick lang={lang} /><button type="button" aria-label={aw(lang, 'close')} onClick={() => setMenu(false)} className="grid size-11 place-items-center rounded-full bg-white/[.08]"><Icon n="x" /></button></div><nav className="space-y-1 text-[19px]">{NAV.map(item)}</nav></div>}
        {draft && <NewLink start={draft} onClose={() => setDraft(null)} />}
        {sale && <div role="status" className="pop glass fixed inset-x-3 top-3 z-[60] mx-auto flex max-w-[420px] items-center gap-4 rounded-[24px] p-4 shadow-[0_0_80px_-10px_rgb(var(--aglow)/.7)] md:left-auto md:right-6 md:top-6"><Flag cc={sale.cc} w={38} /><span className="min-w-0 flex-1 leading-snug"><b className="block text-[16px] font-semibold">{sale.qty} × {eventById(sale.ev).name}</b><span className="text-[14.500px] text-soft">{countryName(sale.cc, lang)}</span></span><b className="big text-[34px] text-a">+{eur(sale.paid, lang)}</b></div>}
        {up > 0 && <LevelUp onClose={() => setUp(0)} />}
        {!hi && (q.get('welcome') ? d.me.demo : !d.me.demo && d.me.status === 'approved' && !d.me.rules) && <Welcome onClose={() => setHi(true)} />}
        <Toasts />
      </div>
    </C.Provider>
  );
}
function LevelUp({ onClose }: { onClose: () => void }) {
  const { d, lang, t, origin } = useMe(), lv = levelFor(d.me.tickets), perk = passWords(lang)[3][lv.n - 1], [busy, setBusy] = useState(false); useEffect(() => { ding(); const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return (
    <div role="dialog" aria-modal aria-label={lv.name} className="fixed inset-0 z-[70] grid place-items-center overflow-y-auto bg-black"><video src="/footage/fireworks.mp4" autoPlay muted loop playsInline className="fixed inset-0 size-full object-cover opacity-75" /><i className="fixed inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,rgb(0_0_0/.1),rgb(0_0_0/.92))]" />
      <div className="pop relative grid items-center gap-x-16 gap-y-9 px-6 py-12 text-center md:grid-cols-[auto_minmax(0,480px)] md:text-left"><div className="swing mx-auto"><Pass name={d.me.name} city={d.me.city} spot={d.rank.city.rank} code={d.me.code} level={lv.n} ev={passEv(d.me)} runs={runsOf(d.me)} lang={lang} w="min(62vw, 340px)" strap={false} /></div><div><h2 className="big text-[clamp(3rem,7vw,6rem)]">{lv.name}</h2><p className="mt-4 text-[21px] font-medium">{share(lv.pct, lang)}. {perk}</p><div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start"><button type="button" className="btn" disabled={busy} onClick={async () => { setBusy(true); save(await storyCard({ big: d.me.name, top: lv.name, line: `${town(d.me.cityName, lang)} ${seat(d.rank.city.rank)}`, code: d.me.code, link: `${origin.replace(/^https?:\/\//, '')}/${d.me.slug}`, pic: photo('fireworks'), accent: LEVEL_COLOR[lv.n] }), `${lv.name.toLowerCase().replace(/ /g, '-')}.png`); setBusy(false); }}><Icon n="down" s={18} />{t('story')}</button><button type="button" className="btn ghost" onClick={onClose}>{t('close')}</button></div></div></div>
    </div>
  );
}
/** Nobody is signed in: join, or look at the app of an invented creator. */
function Out({ text, lang }: { text: string; lang: Lang }) {
  const [list] = useState([['SELLY', 'Selly', 'RO'], ['ILINCA-LR', 'Ilinca Diaries', 'RO'], ['FRIEDA-65', 'Frieda After Dark', 'DE'], ['MATTEO-LC', 'Matteo Loves Bass', 'IT']]);
  return (
    <main lang={lang} className="relative isolate grid min-h-dvh place-items-center overflow-hidden px-5 py-16"><img src={photo('crowd')} alt="" className="zoom absolute inset-0 -z-20 size-full object-cover opacity-50" /><i className="absolute inset-0 -z-10 bg-[radial-gradient(70%_70%_at_50%_45%,rgb(0_0_0/.35),#000)]" />
      <div className="w-full max-w-[520px] text-center"><a href="/" className="mx-auto mb-10 flex w-fit items-center gap-2.5"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[19px]" /><span className="big mt-px text-[21px] tracking-normal text-a">Worldwide</span></a><h1 className="big text-[clamp(3rem,9vw,5.4rem)]">{tr(lang, 'title')}</h1>{text && <p role="alert" className="mt-5 rounded-2xl bg-bad/15 px-5 py-3.5 text-[#ffb3b3]">{text}</p>}<a href="/join" className="btn mt-8 w-full !min-h-[60px] !text-[18px]">{tr(lang, 'cta')}</a>
        <div className="glass mt-10 rounded-[24px] p-5 text-left"><p className="mb-3 text-[15px] text-soft">See the app of a sample account</p><div className="grid grid-cols-2 gap-2">{list.map(([code, name, cc]) => <a key={code} href={`/app?as=${code}`} className="flex items-center gap-2.5 rounded-xl bg-white/[.06] px-3.5 py-3 text-[15px] font-semibold hover:bg-white/[.12]">{PHOTO[name] ? <Face name={name} s={26} /> : <Flag cc={cc} />}<span className="truncate">{name}</span></a>)}</div></div></div>
    </main>
  );
}
export { LEVELS, toast };
