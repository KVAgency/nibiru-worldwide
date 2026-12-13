'use client';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Icon, act, useLive } from '@/components/ui';
import { Hq, Level, Switch, Toasts, Wait, toast, type Ctx } from './bits';

const load = (f: () => Promise<any>, name: string) => dynamic(() => f().then(m => m[name]), { ssr: false, loading: () => <Wait h={520} /> });
const VIEW: Record<string, React.ComponentType> = {
  home: load(() => import('./home'), 'Home'), creators: load(() => import('./creators'), 'Creators'), outreach: load(() => import('./outreach'), 'Outreach'), winners: load(() => import('./winners'), 'Winners'), videos: load(() => import('./videos'), 'Videos'),
  campaigns: load(() => import('./campaigns'), 'Campaigns'), missions: load(() => import('./content'), 'Missions'), songs: load(() => import('./label'), 'Label'), numbers: load(() => import('./numbers'), 'Numbers'), start: load(() => import('./start'), 'Start'), artists: load(() => import('./artists'), 'Artists'),
  links: load(() => import('./growth'), 'Links'), emails: load(() => import('./growth'), 'Emails'), insights: load(() => import('./growth'), 'Insights'), money: load(() => import('./money'), 'Money'), settings: load(() => import('./settings'), 'Settings'),
};
const Person = load(() => import('./creators'), 'Person') as React.ComponentType<{ code: string; onClose: () => void }>;
type Item = { id: string; name: string; icon: string; badge?: string };
const NAV: Item[][] = [
  [{ id: 'home', name: 'Overview', icon: 'globe' }, { id: 'numbers', name: 'Numbers', icon: 'percent' }],
  [{ id: 'creators', name: 'Creators', icon: 'users', badge: 'check' }, { id: 'start', name: 'Onboarding', icon: 'door' }, { id: 'outreach', name: 'Outreach', icon: 'send', badge: 'due' }, { id: 'campaigns', name: 'Campaigns', icon: 'bolt' }],
  [{ id: 'videos', name: 'Check videos', icon: 'film', badge: 'films' }, { id: 'winners', name: 'Winners', icon: 'trophy', badge: 'won' }, { id: 'missions', name: 'Missions', icon: 'flag', badge: 'ideas' }, { id: 'songs', name: 'Songs', icon: 'music' }, { id: 'artists', name: 'Artists', icon: 'mic' }],
  [{ id: 'links', name: 'Links and funnel', icon: 'link' }, { id: 'emails', name: 'Emails', icon: 'mail' }, { id: 'insights', name: 'Insights', icon: 'chart' }, { id: 'money', name: 'Money', icon: 'wallet', badge: 'pay' }, { id: 'settings', name: 'Settings', icon: 'gear' }],
];
const ALL = NAV.flat();

export function Shell({ locked, origin }: { locked: boolean; origin: string }) {
  const path = usePathname(), section = ALL.some(x => x.id === path.split('/')[2]) ? path.split('/')[2] : 'home', [world, setWorld] = useState<Ctx['world']>(''), [real, setReal] = useState(false), [code, setCode] = useState(''), [find, setFind] = useState(false), [menu, setMenu] = useState(false), [ready, setReady] = useState(false);
  useEffect(() => { const w = localStorage.getItem('hq-world'); if (w === 'bp' || w === 'nb') setWorld(w); setReal(localStorage.getItem('hq-real') === '1'); const c = new URLSearchParams(location.search).get('creator'); if (c) setCode(c); setReady(true); }, []);
  const { data: b, reload } = useLive<any>(ready ? `/api/live?part=badges${world && `&world=${world}`}${real ? '&real=1' : ''}` : null, 6000);
  const go = useCallback((id: string) => { history.pushState(null, '', id === 'home' ? '/hq' : `/hq/${id}`); setMenu(false); setFind(false); scrollTo(0, 0); }, []);
  useEffect(() => { const k = (ev: KeyboardEvent) => { if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); setFind(x => !x); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const ctx = useMemo<Ctx>(() => ({ world, real, go, person: setCode, pulse: reload, locked, origin }), [world, real, go, reload, locked, origin]), View = VIEW[section];
  const pick = (w: Ctx['world']) => { setWorld(w); localStorage.setItem('hq-world', w); if (section === 'songs' || section === 'artists') go('home'); };
  const marks = (
    <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="World">
      {([['', 'All'], ['bp', 'Beach, Please!'], ['nb', 'NIBIRU']] as const).map(([w, name]) => <button key={w} type="button" title={name} aria-label={name} aria-pressed={section !== 'songs' && section !== 'artists' && world === w} onClick={() => pick(w)} data-world={w || 'bp'} className="grid h-12 place-items-center rounded-xl bg-white/[.04] text-[13px] font-semibold text-soft transition hover:bg-white/[.09] aria-pressed:bg-white/[.1] aria-pressed:text-white aria-pressed:shadow-[inset_0_0_0_1.5px_var(--a)]">{w === 'bp' ? <img src="/marks/bp.svg" alt="" className="h-9" /> : w === 'nb' ? <img src="/marks/nibiru-icon.svg" alt="" className="h-6" /> : 'All'}</button>)}
      <button type="button" title="Global Records" aria-label="Global Records" aria-pressed={section === 'songs' || section === 'artists'} onClick={() => go('songs')} data-world="gr" className="grid h-12 place-items-center rounded-xl bg-white/[.04] text-[10px] font-bold leading-[1.1] text-soft transition hover:bg-white/[.09] aria-pressed:bg-white/[.1] aria-pressed:text-white aria-pressed:shadow-[inset_0_0_0_1.5px_var(--a)]"><span>Global<br />Records</span></button>
    </div>
  );
  const nav = <nav aria-label="Team" className="noscroll mt-5 flex-1 space-y-3.5 overflow-y-auto">{NAV.map((g, i) => <div key={i} className="space-y-0.5">{g.map(x => { const n = x.badge && b?.[x.badge]; return <a key={x.id} href={x.id === 'home' ? '/hq' : `/hq/${x.id}`} onClick={ev => { if (ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); go(x.id); }} aria-current={x.id === section ? 'page' : undefined} className="flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[15px] md:min-h-[36px] font-medium text-soft transition-colors hover:bg-white/[.05] hover:text-white aria-[current]:bg-white/[.09] aria-[current]:text-white"><Icon n={x.icon} s={19} className={x.id === section ? 'text-a' : ''} />{x.name}{n ? <span className="tab ml-auto rounded-full bg-white/[.08] px-2 py-0.5 text-[12.5px] font-semibold text-[#d4d7dc]">{n > 999 ? `${Math.floor(n / 1000)}k` : n}</span> : null}</a>; })}</div>)}</nav>;
  const foot = <div className="mt-5 space-y-1 border-t border-edge pt-4"><Switch on={!real} set={v => { setReal(!v); localStorage.setItem('hq-real', v ? '0' : '1'); toast(v ? 'Sample data is on' : 'Only real sign-ups and sales'); }} label="Sample data" /><p className="text-[12.5px] leading-snug text-dim">Hackstage prototype by Alex and Darius.{b ? ` ${b.real} real ${b.real === 1 ? 'sign-up' : 'sign-ups'} so far.` : ''}</p></div>;
  return (
    <Hq.Provider value={ctx}>
      <div data-world={section === 'songs' || section === 'artists' ? 'gr' : world || 'bp'} className="min-h-dvh md:pl-[248px]">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-edge bg-black px-4 pb-5 pt-5 md:flex"><a href="/" className="mb-5 flex items-center gap-2.5 px-1 text-[16px] font-semibold"><img src="/icon.svg" alt="" className="size-7" />NIBIRU Worldwide</a>{marks}{nav}{foot}</aside>
        <div className="sticky top-0 z-30 flex h-[64px] items-center gap-3 bg-gradient-to-b from-black via-black/85 to-transparent px-4 md:px-9">
          <button type="button" aria-label="Menu" onClick={() => setMenu(true)} className="grid size-11 place-items-center rounded-full bg-white/[.07] md:hidden"><Icon n="menu" /></button>
          <button type="button" onClick={() => setFind(true)} className="glass flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full px-4 text-[15px] text-dim transition hover:text-white md:max-w-[440px]"><Icon n="search" s={18} /><span className="truncate">Find a creator, a city or a page</span><kbd className="ml-auto hidden font-sans text-[12.5px] md:block">Ctrl K</kbd></button>
          <div id="hq-slot" className="hidden md:block" />
          <div className="ml-auto flex items-center gap-2.5">{b?.sim && <button type="button" onClick={async () => { await act('sim', { on: false }); toast('Fast sales stopped'); reload(); }} className="tag live !h-9 !px-3.5">Fast sales</button>}<button type="button" className="btn s !hidden md:!inline-flex" onClick={() => go('campaigns')}><Icon n="bolt" s={16} />New campaign</button></div>
        </div>
        <main className={`relative px-4 pb-28 md:px-9 md:pb-20 ${section === 'home' ? '' : 'pt-5 md:pt-7'}`}>{ready ? <View key={section} /> : <Wait h={520} />}</main>
        <nav aria-label="Main" className="glass fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-[22px] p-1.5 md:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>{['home', 'creators', 'winners', 'campaigns'].map(id => { const x = ALL.find(y => y.id === id)!; return <button key={id} type="button" onClick={() => go(id)} aria-current={id === section ? 'page' : undefined} className="grid min-h-[52px] place-items-center rounded-2xl text-[11.5px] font-medium text-soft aria-[current]:bg-white/[.1] aria-[current]:text-white"><Icon n={x.icon} s={21} />{x.name}</button>; })}<button type="button" onClick={() => setMenu(true)} className="grid min-h-[52px] place-items-center rounded-2xl text-[11.5px] font-medium text-soft"><Icon n="menu" s={21} />More</button></nav>
        {menu && <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-black px-5 pb-8 pt-5 md:hidden"><button type="button" aria-label="Close" onClick={() => setMenu(false)} className="mb-4 ml-auto grid size-11 place-items-center rounded-full bg-white/[.08]"><Icon n="x" /></button>{marks}{nav}{foot}</div>}
        {find && <Finder onClose={() => setFind(false)} go={go} person={c => { setFind(false); setCode(c); }} />}
        {code && <Person code={code} onClose={() => setCode('')} />}
        <Toasts />
      </div>
    </Hq.Provider>
  );
}
function Finder({ onClose, go, person }: { onClose: () => void; go: (s: string) => void; person: (c: string) => void }) {
  const [t, setT] = useState(''), [at, setAt] = useState(0), box = useRef<HTMLDialogElement>(null), { data } = useLive<any>(t.trim().length > 1 ? `/api/live?part=creators&q=${encodeURIComponent(t.trim())}` : null, 60000);
  useEffect(() => { box.current?.showModal(); }, []);
  const pages = ALL.filter(x => !t || x.name.toLowerCase().includes(t.toLowerCase())).map(x => ({ id: 'p' + x.id, run: () => go(x.id), el: <><span className="grid size-9 place-items-center rounded-full bg-white/[.07]"><Icon n={x.icon} s={18} /></span>{x.name}</> }));
  const folks = t.trim().length > 1 ? (data?.list ?? []).slice(0, 8).map((c: any) => ({ id: c.code, run: () => person(c.code), el: <><span className="grid size-9 place-items-center rounded-full bg-white/[.07] text-[12px] font-bold">{c.name.slice(0, 2).toUpperCase()}</span><span className="min-w-0 flex-1 truncate">{c.name}</span><span className="flex items-center gap-2 text-soft"><Flag cc={c.cc} />{c.cityName}</span><Level n={c.level} /></> })) : [], rows = [...folks, ...pages].slice(0, 11), i = Math.min(at, rows.length - 1);
  return <dialog ref={box} aria-label="Find" className="sheet !top-[14vh] !translate-y-0" onClose={onClose} onClick={ev => { if (ev.target === box.current) onClose(); }}><input autoFocus value={t} onChange={ev => { setT(ev.target.value); setAt(0); }} onKeyDown={ev => { if (ev.key === 'ArrowDown') { ev.preventDefault(); setAt(Math.min(rows.length - 1, i + 1)); } if (ev.key === 'ArrowUp') { ev.preventDefault(); setAt(Math.max(0, i - 1)); } if (ev.key === 'Enter') rows[i]?.run(); }} placeholder="Name, code, city or page" aria-label="Find" className="h-[66px] w-full bg-transparent px-6 text-[19px] outline-none placeholder:text-dim" /><div className="max-h-[56vh] overflow-y-auto border-t border-edge p-2">{rows.map((r, k) => <button key={r.id} type="button" onMouseEnter={() => setAt(k)} onClick={r.run} className={`flex min-h-[54px] w-full items-center gap-3.5 rounded-xl px-3 text-left text-[15.5px] ${k === i ? 'bg-white/[.08]' : ''}`}>{r.el}</button>)}{!rows.length && <p className="px-4 py-8 text-center text-soft">Nothing with this name.</p>}</div></dialog>;
}
