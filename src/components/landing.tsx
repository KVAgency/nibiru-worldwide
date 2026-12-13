'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CITIES, countryName, type City, type Lang } from '@/lib/geo';
import { findTowns, sameTown, town } from '@/lib/towns';
import { tickets as inTickets } from '@/lib/app-words';
import { CITY_GOAL, IDEA, INVITE, LEVELS, commission, eventById, levelFor, nextLevel, LEVEL_COLOR, METAL } from '@/lib/brand';
import { aw } from '@/lib/app-words';
import { TONGUE_CC, TONGUES, TONGUE_NAME, lineIn, recText, type Tongue } from '@/lib/lines';
import { cover, photo } from '@/lib/media';
import { compact, eur, num, share, tr } from '@/lib/i18n';
import { passWords, site } from '@/lib/site';
import { how } from '@/lib/how';
import { STEPS } from '@/lib/label';
import { Climb } from './artist-send';
import { Count, Film, Flag, Icon, LangPick, Poster, act, once, useLive, type Name } from './ui';
import { Globe, type Dot, type Ping } from './globe';
import { Pass } from './pass';

type Pulse = { now: number; people: number; paid: number; creators: number; countries: number; sales: (Ping & { at: number; name: string; city: string; cc: string; qty: number; ev: string; paid: number })[] };
const H2 = 'big text-[clamp(2.7rem,6.4vw,5.6rem)]', WRAP = 'mx-auto w-full max-w-[1320px] px-5 md:px-10';

export function Nav({ lang, base = '' }: { lang: Lang; /** Where the links of the menu lead when this is not the home page. */ base?: string }) {
  const t = site(lang);
  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 md:top-5">
      <nav className="glass mx-auto flex h-[58px] max-w-[1180px] items-center gap-1 rounded-full pl-4 pr-2 sm:pl-5">
        <a href={base || '#top'} className="flex items-center gap-1.5 sm:gap-2.5" aria-label="NIBIRU Worldwide"><img src="/marks/nibiru.svg" alt="NIBIRU" className="h-[14px] sm:h-[19px]" /><span className="big mt-px text-[16px] tracking-normal text-a sm:text-[21px]">Worldwide</span></a>
        <div className="mx-auto hidden items-center gap-1 lg:flex"><a href="/how" aria-current={base ? 'page' : undefined} className="whitespace-nowrap rounded-full px-4 py-2 text-[15px] font-medium text-soft transition hover:bg-white/10 hover:text-white aria-[current]:text-white">{how(lang).name}</a>{(['earn', 'music', 'lineup', 'cities'] as const).map((h, i) => <a key={h} href={`${base}#${h}`} className="rounded-full px-4 py-2 text-[15px] font-medium text-soft transition hover:bg-white/10 hover:text-white">{t.nav[i]}</a>)}</div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0"><LangPick lang={lang} className="hidden max-w-[118px] sm:block" /><a href="/app" className={`px-1 text-[15px] font-medium text-soft hover:text-white sm:px-3 ${tr(lang, 'cta').length > 15 ? 'max-[430px]:hidden' : ''}`} aria-label={t.nav[4]}><Icon n="user" s={22} className="sm:hidden" /><span className="hidden whitespace-nowrap sm:inline">{t.nav[4]}</span></a><a href="/join" className="btn s max-sm:!px-4 max-sm:!text-[14px]">{tr(lang, 'cta')}</a></div>
      </nav>
    </header>
  );
}

export function Hero({ lang, dots, by, near, first }: { lang: Lang; dots: Dot[]; by?: string; near: number; first: Omit<Pulse, 'sales' | 'now'> }) {
  const t = site(lang), { data } = useLive<Pulse>('/api/pulse', 6000), [pings, setPings] = useState<Ping[]>([]), [toast, setToast] = useState<Pulse['sales'][number]>(), q = useRef<Pulse['sales']>([]), old = useRef<Set<string> | null>(null), n = data ?? first;
  useEffect(() => { once('visit', () => act('visit')); }, []);
  useEffect(() => { if (!data) return; if (!old.current) { old.current = new Set(data.sales.slice(4).map(s => s.id)); } for (const s of [...data.sales].reverse()) if (!old.current.has(s.id)) { old.current.add(s.id); q.current.push(s); } }, [data]);
  useEffect(() => { const t = setInterval(() => { const s = q.current.shift(); if (s) { setToast(s); setPings(p => [...p.slice(-5), s]); } }, 4200); return () => clearInterval(t); }, []);
  return (
    <section id="top" className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10"><Globe dots={dots} pings={pings} className="hidden h-full w-full md:block" dist={2.95} shift={[0.17, 0.1]} focus={{ lat: 30, lng: 41 }} label="Costinești" /><Globe dots={dots} pings={pings} className="h-[640px] w-full md:hidden" dist={4.0} shift={[0, 0.02]} focus={{ lat: 34, lng: 26 }} /><div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(0_0_0/.88),rgb(0_0_0/.35)_46%,transparent_70%)] max-md:bg-[linear-gradient(180deg,rgb(0_0_0/.2),rgb(0_0_0/.55)_300px,#000_640px)]" /><div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black" /></div>
      <div className={`${WRAP} grid min-h-[min(940px,100svh)] items-center gap-10 pb-24 pt-28 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:pb-28 md:pt-32`}>
        <div>
          {by && <p className="tag good pop mb-5 h-9 px-4 text-[15px]">{tr(lang, 'by', { name: by })}</p>}
          <h1 className="big text-[clamp(3.7rem,7.9vw,8.4rem)]">{tr(lang, 'title')}</h1>
          <p className="mt-5 max-w-[34rem] text-[19px] leading-relaxed text-soft">{tr(lang, 'sub')}</p>
          <div className="mt-8 flex flex-wrap gap-2.5 sm:gap-3"><a href="/join" className="btn !min-h-[58px] !px-6 !text-[17px] sm:!min-h-[64px] sm:!px-11 sm:!text-[19px]">{tr(lang, 'cta')}</a><a href="/how" className="btn ghost !min-h-[58px] !px-6 !text-[17px] sm:!min-h-[64px] sm:!px-9 sm:!text-[19px]">{how(lang).name}</a></div>
          <dl className="mt-9 grid grid-cols-[1.05fr_1.35fr_1fr_.8fr] gap-x-3 gap-y-5 sm:mt-12 sm:flex sm:flex-wrap sm:gap-x-10">{([[n.people, t.live[0]], [n.paid, t.live[1]], [n.creators, t.live[2]], [n.countries, t.live[3]]] as const).map(([v, l], i) => <div key={l}><dd className="big text-[clamp(1.55rem,3vw,2.9rem)]"><Count n={v} f={x => (i === 0 ? compact(x, lang) : i === 1 ? eur(Math.round(x), lang) : num(x, lang))} /></dd><dt className="mt-1 text-[13px] leading-tight text-soft sm:text-[15px]">{l}</dt></div>)}</dl>
          <p className="mt-4 text-[13.5px] text-dim">{tr(lang, 'samplenum')}</p>
        </div>
        <div className="relative mx-auto mt-10 w-[min(78vw,348px)] md:mt-16"><div className="swing"><Pass name="" city={near} level={1} spot={4} w="min(78vw, 348px)" lang={lang} /></div></div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-7 z-10 px-5 md:px-10" aria-live="polite">{toast && <div key={toast.id} className="pop glass mx-auto flex w-fit max-w-full items-center gap-3 rounded-full py-2 pl-3 pr-5 text-[15px]"><Flag cc={toast.cc} w={24} /><span className="truncate"><b>{toast.name}</b> <span className="text-soft">{town(toast.city, lang)}</span></span><span className="hidden text-soft sm:inline">{toast.qty} × {toast.ev}</span><b className="tab text-a">+{eur(toast.paid, lang)}</b></div>}</div>
    </section>
  );
}

export function Ways({ lang }: { lang: Lang }) {
  const t = site(lang), cards = [
    { big: `${LEVELS[0].pct}–${LEVELS[4].pct}%`, h: tr(lang, 'w1'), d: tr(lang, 'w1d'), m: <Film src="hands" className="h-full w-full" /> },
    { big: eur(INVITE.eur, lang), h: tr(lang, 'w2'), d: tr(lang, 'w2d'), m: <Film src="ride" className="h-full w-full" /> },
    { big: `${eur(15, lang)}+`, h: tr(lang, 'w3'), d: tr(lang, 'w3d'), m: <Film src="dance" className="h-full w-full" /> },
    { big: `+${IDEA.pct}%`, h: t.w4, d: t.w4d, m: <Film src="drone" className="h-full w-full" /> },
  ];
  return (
    <section id="earn" className={`${WRAP} pt-28 md:pt-40`}>
      <h2 className={H2}>{t.ways}</h2>
      <div className="noscroll -mx-5 mt-10 flex snap-x gap-4 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:px-0">{cards.map(c => <article key={c.h} className="relative isolate aspect-[9/15] w-[76vw] max-w-[320px] shrink-0 snap-center overflow-hidden rounded-[26px] md:w-auto md:max-w-none"><div className="absolute inset-0 -z-10">{c.m}</div><div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(0_0_0/.1),rgb(0_0_0/.1)_30%,rgb(0_0_0/.92)_78%)]" /><div className="absolute inset-x-0 bottom-0 p-6"><p className="big text-[clamp(2.6rem,4vw,3.9rem)] text-a">{c.big}</p><h3 className="mt-2 text-[21px] font-bold leading-tight">{c.h}</h3><p className="mt-2 text-[15px] leading-snug text-white/75">{c.d}</p></div></article>)}</div>
    </section>
  );
}

const TK = [0, 1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 70, 100, 125, 150, 200, 250, 300, 400, 500, 650], OT = [0, 5, 10, 25, 50, 75, 100, 150, 250, 400, 600, 800, 1000];
export function Calc({ lang }: { lang: Lang }) {
  const t = site(lang), [a, setA] = useState(9), [b, setB] = useState(6), [c, setC] = useState(4), tickets = TK[a], theirs = OT[b], parts = [commission(0, tickets, eventById().eur), (theirs * eventById().eur * IDEA.pct) / 100, c * INVITE.eur], sum = parts.reduce((x, y) => x + y, 0), lv = levelFor(tickets + c * INVITE.tickets), nx = nextLevel(tickets + c * INVITE.tickets);
  const row = (i: number, v: number, max: number, set: (n: number) => void, show: string) => <label className="block"><span className="flex items-baseline justify-between gap-4"><span className="text-[17px] text-soft">{t.s[i]}</span><b className="tab text-[22px]">{show}</b></span><input type="range" min={0} max={max} value={v} style={{ ['--v' as string]: `${(v / max) * 100}%` }} onChange={ev => set(+ev.target.value)} aria-valuetext={show} /></label>;
  return (
    <section className={`${WRAP} pt-28 md:pt-40`}>
      <div className="grid items-center gap-x-20 gap-y-14 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <h2 className={H2}>{t.calc}</h2>
          <p className="big mt-8 text-[clamp(5rem,12vw,10.5rem)] leading-[0.86] text-a"><Count n={sum} f={x => eur(Math.round(x), lang)} /></p>
          <div className="mt-6 flex h-3.5 gap-1 overflow-hidden rounded-full">{parts.map((p, i) => <i key={i} className="block h-full rounded-full transition-[flex-grow] duration-500" style={{ flexGrow: Math.max(0.0001, p), background: ['var(--a)', '#fff', '#70757f'][i] }} />)}</div>
          <div className="mt-9 grid gap-6">{row(0, a, TK.length - 1, setA, num(tickets, lang))}{row(1, b, OT.length - 1, setB, num(theirs, lang))}{row(2, c, 30, setC, num(c, lang))}</div>
        </div>
        <div className="flex flex-col items-center"><Pass name={lv.name} level={lv.n} spot={4} w="min(72vw, 330px)" strap={false} lang={lang} /><p className="mt-8 text-center text-[19px] font-semibold">{share(lv.pct, lang)}<span className="mx-2 text-dim">|</span>{passWords(lang)[3][lv.n - 1]}</p>{nx && <p className="mt-1 text-center text-[15px] text-soft">{nx.name}: {num(nx.at, lang)}</p>}</div>
      </div>
      <h3 className="big mt-24 text-center text-[clamp(1.9rem,3.6vw,3.1rem)]">{t.perks}</h3>
      <Levels lang={lang} />
    </section>
  );
}

/** 0–24 tickets, 25–49 tickets, 300+ tickets. */
const span = (i: number, lang: Lang) => { const from = LEVELS[i].at, to = LEVELS[i + 1] ? LEVELS[i + 1].at - 1 : from; return inTickets(lang, to).replace(String(to), LEVELS[i + 1] ? `${from}–${to}` : `${from}+`); };
/** The five passes. The one under the mouse stands up, lights up and turns with the mouse; on a phone it is the one in the middle. */
function Levels({ lang }: { lang: Lang }) {
  const box = useRef<HTMLOListElement>(null), turn = (ev: React.PointerEvent<HTMLLIElement>, on = true) => { const n = ev.currentTarget.querySelector<HTMLElement>('.pass'); if (!n || ev.pointerType === 'touch') return; const r = n.getBoundingClientRect(), x = on ? (ev.clientX - r.left) / r.width - 0.5 : 0, y = on ? (ev.clientY - r.top) / r.height - 0.5 : 0; for (const [k, v] of [['--ry', `${x * 24}deg`], ['--rx', `${-y * 18}deg`], ['--mx', `${50 + x * 100}%`], ['--my', `${50 + y * 100}%`]]) n.style.setProperty(k, v); };
  useEffect(() => { const b = box.current; if (!b || matchMedia('(hover: hover)').matches) return; const io = new IntersectionObserver(l => l.forEach(x => x.target.classList.toggle('on', x.isIntersecting)), { root: b, rootMargin: '0px -42% 0px -42%' }); b.querySelectorAll('li').forEach(x => io.observe(x)); return () => io.disconnect(); }, []);
  return <ol ref={box} className="fan noscroll -mx-5 mt-4 flex gap-5 overflow-x-auto px-[calc(50vw-99px)] pb-12 pt-12 md:mx-0 md:justify-center md:overflow-visible md:px-0 md:pb-4">{LEVELS.map((l, i) => <li key={l.n} className="relative w-[198px] shrink-0 md:w-auto" style={{ ['--r' as string]: `${(i - 2) * 2.2}deg`, ['--y' as string]: `${Math.abs(i - 2) * 12}px`, ['--metal' as string]: LEVEL_COLOR[l.n] }} onPointerMove={turn} onPointerLeave={ev => turn(ev, false)}><Pass name={l.name} level={l.n} spot={4} w={204} strap={false} tilt={false} lang={lang} /><div className="txt mt-6 text-center"><p className="pct big text-[42px] leading-none">{share(l.pct, lang)}</p><p className="mt-2.5 text-[16px] font-semibold">{span(i, lang)}</p><p className="why mx-auto mt-1 max-w-[190px] text-[14px] leading-snug text-soft">{passWords(lang)[3][l.n - 1]}</p></div></li>)}</ol>;
}

/** Global Records: a song starts with ten creators and opens country after country. */
export function Music({ lang }: { lang: Lang }) {
  const t = site(lang), [at, setAt] = useState(0), box = useRef<HTMLElement>(null), touched = useRef(false), s = STEPS[at], all = [...new Set(CITIES.filter(c => c.cc !== 'XK').map(c => c.cc))].slice(0, 30), flags = at === 4 ? [] : s.cc ?? all;
  useEffect(() => { const el = box.current; if (!el) return; let i = 0, timer: ReturnType<typeof setInterval> | undefined; const see = new IntersectionObserver(([x]) => { if (!x.isIntersecting || timer) return; timer = setInterval(() => { if (touched.current || ++i > 4) return clearInterval(timer); setAt(i); }, 1000); }, { threshold: 0.35 }); see.observe(el); return () => { see.disconnect(); clearInterval(timer); }; }, []);
  return (
    <section id="music" ref={box} data-world="gr" className="relative isolate mt-28 overflow-hidden py-24 md:mt-40 md:py-32">
      <img src={photo('blue')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40" loading="lazy" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,rgb(0_0_0/.45)_30%,rgb(0_0_0/.6)_70%,#000)]" />
      <div className={`${WRAP} grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]`}>
        <div><p className="text-[21px] font-semibold tracking-tight">Global Records</p><h2 className={`${H2} mt-4`}>{t.music}</h2><p className="mt-5 max-w-[32rem] text-[19px] leading-relaxed text-white/75">{t.musicd}</p><div className="mt-8 flex flex-wrap gap-3"><a href="/join?run=gr" className="btn">{tr(lang, 'cta')}</a><a href="/artists" className="btn ghost"><Icon n="music" s={18} />{t.imusic}</a></div></div>
        <div><Climb lang={lang} at={at} pick={i => { touched.current = true; setAt(i); }} names={t.steps} className="h-[330px] md:h-[470px]" /><div className="flex min-h-[74px] flex-wrap items-center gap-2 border-t border-edge2 pt-5">{at === 4 ? <><img src="/marks/bp.svg" alt="Beach, Please!" className="h-[52px]" /><img src="/marks/nibiru.svg" alt="NIBIRU" className="ml-6 h-[22px]" /></> : flags.map(k => <Flag key={k} cc={k} w={flags.length > 12 ? 24 : 34} />)}</div></div>
      </div>
    </section>
  );
}

/** One video that sells, and the creators it goes to. Each of them reads it in their own language and films their own version. */
const MADE: [string, string, number][] = [['@lena.after8', 'hands', 104], ['@raya.vibes', 'smoke', 61], ['@kuba.on.tour', 'ride', 48], ['@giulia.roams', 'drone', 37], ['@felix.outside', 'laser', 29], ['@ioana.moves', 'prom', 83], ['@dora.nights', 'arena', 22]];
export function Winner({ lang }: { lang: Lang }) {
  const t = site(lang), [i, set] = useState(0), [hold, setHold] = useState(false), at = (k: number) => TONGUES[(i + k) % TONGUES.length] as Tongue;
  useEffect(() => { if (hold) return; const t = setInterval(() => set(n => (n + 1) % TONGUES.length), 2100); return () => clearInterval(t); }, [hold]);
  const phone = (k: number, cls: string, front = false) => { const l = at(k), w = recText(l), [, film] = MADE[k % MADE.length]; return (
    <div className={`absolute aspect-[9/16] overflow-hidden rounded-[38px] border-[7px] border-[#17181c] bg-black shadow-[0_50px_120px_-30px_#000,0_0_0_1px_rgb(255_255_255/.14)] ${cls}`}><Film src={film} className="absolute inset-0 h-full w-full" /><div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/.45),transparent_28%,transparent_46%,rgb(0_0_0/.85))]" />
      <div key={l} className="pop absolute inset-0" lang={l}><div className="absolute inset-x-4 top-4 flex items-center gap-2"><Flag cc={TONGUE_CC[l]} w={22} /><span className={`tag truncate ${front ? '!bg-a !text-on' : '!bg-black/60'}`}>{w.rec}</span></div>
        <p className="absolute inset-x-5 top-[32%] text-center text-[25px] font-extrabold leading-[1.12] [text-shadow:0_2px_14px_#000,0_0_3px_#000]">{lineIn(l, 'pov').hook}</p>
        <div className="absolute inset-x-4 bottom-5"><p className="mb-3 flex items-baseline justify-between gap-3 text-[14px] font-semibold"><span>{MADE[0][0]}</span><span className="tab text-a">{w.sold}: {MADE[0][2]}</span></p><span className="btn white w-full !min-h-[46px]"><Icon n="play" s={15} />{w.mine}</span></div></div>
    </div>); };
  return (
    <section className="relative isolate mt-28 overflow-hidden py-24 md:mt-40 md:py-32">
      <img src={photo('nebgreen')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45" loading="lazy" /><div className="absolute inset-0 -z-10 bg-[radial-gradient(90%_80%_at_50%_50%,rgb(0_0_0/.55),#000_92%)]" />
      <div className={`${WRAP} grid items-center gap-x-16 gap-y-16 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]`}>
        <div><h2 className={H2}>{t.win}</h2><p className="mt-5 max-w-[36rem] text-[19px] leading-relaxed text-white/75">{t.wind}</p>
          <div className="mt-9 flex max-w-[46rem] flex-wrap gap-2" onMouseLeave={() => setHold(false)}>{TONGUES.map((k, n) => <button key={k} type="button" className="chip" aria-pressed={n === i} onMouseEnter={() => { setHold(true); set(n); }} onFocus={() => { setHold(true); set(n); }} onClick={() => { setHold(true); set(n); }}><Flag cc={TONGUE_CC[k]} w={20} />{TONGUE_NAME[k]}</button>)}</div>
        </div>
        <div className="relative mx-auto aspect-[9/14.4] w-[min(64vw,310px)]">{phone(2, '-right-[30%] top-[9%] hidden w-[82%] rotate-[9deg] opacity-70 sm:block')}{phone(1, '-left-[30%] top-[9%] hidden w-[82%] -rotate-[9deg] opacity-70 sm:block')}{phone(0, 'inset-x-0 top-0 w-full', true)}</div>
      </div>
    </section>
  );
}

export function LineUp({ lang, world, europe, home, cc }: { lang: Lang; world: Name[]; europe: Name[]; home: Name[]; cc: string }) {
  const t = site(lang), [v, set] = useState<'w' | 'e' | 'h'>('w'), rows = v === 'w' ? world : v === 'e' ? europe : home;
  return (
    <section id="lineup" className={`${WRAP} pt-28 md:pt-40`}>
      <div className="flex flex-wrap items-end justify-between gap-6"><div><h2 className={H2}>{t.line}</h2><p className="mt-4 text-[19px] text-soft">{t.lined}</p></div><div className="flex gap-2">{([['w', t.world], ['e', t.europe], ['h', countryName(cc, lang)]] as const).map(([k, n]) => <button key={k} type="button" className="chip" aria-pressed={v === k} onClick={() => set(k)}>{n}</button>)}</div></div>
      <div className="relative isolate mt-12 overflow-hidden rounded-[30px] px-5 py-10 md:px-14 md:py-16"><img src={photo('stage')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="lazy" /><div className="absolute inset-0 -z-10 bg-black/65" /><div key={v} className="pop"><Poster rows={rows} plan={[1, 2, 3, 4, 5, 6, 7]} /></div></div>
    </section>
  );
}

/** Type a city in any language, or pick one. Words that are no city give none, so nobody joins in the wrong one. */
export function CityField({ lang, value, onPick, cc, big }: { lang: Lang; value?: number; onPick: (i?: number) => void; cc: string; big?: boolean }) {
  const [q, setQ] = useState(value === undefined ? '' : town(CITIES[value].name, lang)), same = sameTown(q), picked = !!same && same.i === value, take = (c: City) => { setQ(town(c.name, lang)); onPick(c.i); };
  const hits = useMemo(() => (q.trim() ? findTowns(q) : CITIES.filter(c => c.cc === cc)).slice(0, 6), [q, cc]);
  return (
    <div>
      <div className="relative"><Icon n="search" className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-soft" /><input className={`field !pl-[52px] ${big ? '!min-h-[62px] !rounded-full !text-[19px]' : ''}`} aria-label={tr(lang, 'cityPh')} placeholder={tr(lang, 'cityPh')} value={q} autoComplete="off" onChange={ev => { setQ(ev.target.value); onPick(sameTown(ev.target.value)?.i); }} onBlur={() => same && setQ(town(same.name, lang))} onKeyDown={ev => { if (ev.key === 'Enter' && hits[0]) { ev.preventDefault(); take(hits[0]); } }} /></div>
      {!picked && <div className="mt-3 flex flex-wrap gap-2">{hits.map(c => <button type="button" key={c.i} className="chip" onClick={() => take(c)}><Flag cc={c.cc} w={18} />{town(c.name, lang)}</button>)}{!hits.length && <p className="text-soft">{aw(lang, 'closest')}</p>}</div>}
    </div>
  );
}
type Seat = { name: string; tickets: number; level: number };
/** The ten numbered passes of one city: who has them and which are free. */
export function Seats({ lang, i, small }: { lang: Lang; i: number; small?: boolean }) {
  const { data } = useLive<{ list: Seat[] }>(`/api/pulse?city=${i}`, 20000), list = data?.list ?? [], left = Math.max(0, CITY_GOAL - list.length);
  return (
    <div key={i} className="pop">
      <ol className={`grid gap-2 ${small ? 'grid-cols-5' : 'grid-cols-5 md:grid-cols-10'}`}>{Array.from({ length: CITY_GOAL }, (_, k) => { const s = list[k]; return <li key={k} className={`relative flex aspect-[3/4.3] flex-col justify-between overflow-hidden rounded-[12px] p-2 ${s ? 'bg-raised' : 'bg-[rgb(var(--aglow)/.07)]'}`} style={{ boxShadow: s ? 'inset 0 0 0 1px rgb(255 255 255 / .1)' : 'inset 0 0 0 1.5px var(--a)' }} title={s ? `${s.name}, ${LEVELS[s.level - 1].name}` : ''}>{s && <i className="absolute inset-x-0 top-0 h-1.5" style={{ background: METAL[s.level] }} />}<span className={`big mt-1.5 ${small ? 'text-[20px]' : 'text-[clamp(1.3rem,2.3vw,2.1rem)]'} ${s ? 'text-white/35' : 'text-a'}`}>{String(k + 1).padStart(2, '0')}</span><span className="truncate text-[12.5px] font-semibold leading-tight">{s ? s.name.split(' ')[0] : ''}</span></li>; })}</ol>
      {data && <p className="mt-4 text-[19px] font-semibold">{left ? tr(lang, 'left', { n: left, city: town(CITIES[i].name, lang) }) : tr(lang, 'full', { city: town(CITIES[i].name, lang) })}</p>}
    </div>
  );
}
export function Cities({ lang, cc, start }: { lang: Lang; cc: string; start: number }) {
  const [i, set] = useState(start);
  return (
    <section id="cities" className="relative isolate mt-28 overflow-hidden py-24 md:mt-40 md:py-36">
      <img src={photo('island')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="lazy" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,rgb(0_0_0/.25)_30%,rgb(0_0_0/.45)_70%,#000)]" />
      <div className={WRAP}><div className="glass mx-auto max-w-[1060px] rounded-[30px] p-6 md:p-12"><h2 className={H2}>{tr(lang, 'city')}</h2><div className="mt-8 max-w-[30rem]"><CityField lang={lang} cc={cc} onPick={x => x !== undefined && set(x)} big /></div><div className="mt-9"><Seats lang={lang} i={i} /></div><a className="btn mt-7" href={`/join?city=${i}`}>{tr(lang, 'cta')}</a></div></div>
    </section>
  );
}

export function Foot({ lang }: { lang: Lang }) {
  const t = site(lang);
  return (
    <>
      <section className={`${WRAP} grid gap-x-20 gap-y-10 pt-28 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:pt-36`}><h2 className={H2}>{t.ask}</h2><div>{t.faq.map(([q, a]) => <details key={q} className="group border-b border-edge2"><summary className="flex list-none items-center justify-between gap-6 py-6 text-[20px] font-semibold [&::-webkit-details-marker]:hidden">{q}<Icon n="plus" className="text-a transition group-open:rotate-45" s={24} /></summary><p className="max-w-[38rem] pb-7 text-[17px] leading-relaxed text-soft">{a}</p></details>)}</div></section>
      <section className="relative isolate mt-28 flex min-h-[88svh] items-end overflow-hidden md:mt-40"><img src={photo('night')} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="lazy" /><div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#000,transparent_34%,rgb(0_0_0/.2)_55%,#000)]" /><div className={`${WRAP} pb-20`}><h2 className="big text-[clamp(3.6rem,10vw,10rem)]">{t.last}</h2><a href="/join" className="btn mt-8 !min-h-[60px] !px-10 !text-[18px]">{tr(lang, 'cta')}</a></div></section>
    </>
  );
}
