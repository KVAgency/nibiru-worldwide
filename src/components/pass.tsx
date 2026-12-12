'use client';
// The all-access pass. The map on it is the creator's own part of the world, with the way from their city to the beach.
import { useEffect, useRef, useState } from 'react';
import { CITIES, kmToFestival } from '@/lib/geo';
import { ACCENT, LEVELS, PHOTO, WORLDS, eventById, HOLO, type World } from '@/lib/brand';
import { dates, num, tr } from '@/lib/i18n';
import { BEACH, coords, routeMap } from '@/lib/route-map';
import { passWords } from '@/lib/site';
import type { Lang } from '@/lib/geo';
import { aw } from '@/lib/app-words';
import { Copy, Flag, Icon } from './ui';

/** One address for every festival a creator posts for, and the way to the songs. */
export function Pages({ lang, host, pages, songs }: { lang: Lang; host: string; pages: { w: World; path: string }[]; songs: boolean }) {
  const full = (x: string) => `${host.startsWith('localhost') ? 'http' : 'https'}://${host}/${x}`;
  return <div className="rows">{pages.map(x => <div key={x.w} data-world={x.w} className="flex items-center gap-4 py-3.5 first:pt-0"><div className="min-w-0 flex-1"><b className="block text-[16px] font-semibold text-a">{WORLDS[x.w]}</b><span className="mt-0.5 block break-all font-code text-[15px] leading-snug">{host}/<span className="font-semibold">{x.path}</span></span></div><Copy text={full(x.path)} label={aw(lang, 'copy')} done={aw(lang, 'copied')} className="btn ghost s shrink-0" /></div>)}{songs && <div data-world="gr" className="flex items-center gap-4 py-3.5 last:pb-0"><b className="min-w-0 flex-1 text-[16px] font-semibold text-a">{WORLDS.gr}</b><a href="/app/songs" className="btn ghost s shrink-0"><Icon n="music" s={16} />{aw(lang, 'songs')}</a></div>}</div>;
}

const TINT = [['#dfe3e8'], ['#a4ffb5'], ['#a9d0ff'], ['#dcbcff'], ['#ffe09a'], HOLO];
/** The first words of the name field: Your name, Numele tău, Il tuo nome. */
export const yourName = (l: Lang) => tr(l, 'ph').split(' ').slice(0, l === 'it' ? 3 : 2).join(' ');
export type PassData = { name: string; city?: number; spot?: number; code?: string; level: number; lang?: Lang; ev?: string; runs?: World[] };
export function Pass({ name, city, spot, code, level, look = level, lang = 'en', ev = 'bp27', runs = [], w = 320, strap = true, tilt = true, className = '' }: PassData & { look?: number; w?: number | string; strap?: boolean; tilt?: boolean; className?: string }) {
  const el = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), c = city === undefined ? undefined : CITIES[city], lv = LEVELS[level - 1], pin = PHOTO[name], e = eventById(ev === 'gr' ? 'bp27' : ev), [small, setSmall] = useState(false);
  useEffect(() => { const v = cv.current; if (!v) return; const tiny = v.clientWidth > 0 && v.clientWidth < 215; setSmall(tiny); routeMap(v, c, { accent: getComputedStyle(v).getPropertyValue('--key').trim() || '#14ff2c', pin, names: !tiny, tint: TINT[look] }).catch(() => {}); }, [c, look, pin, runs[0]]);
  useEffect(() => { const n = el.current; if (!n || !tilt || !matchMedia('(hover: hover)').matches) return; const mv = (ev: PointerEvent) => { const r = n.getBoundingClientRect(), x = (ev.clientX - r.left - r.width / 2) / innerWidth, y = (ev.clientY - r.top - r.height / 2) / innerHeight; n.style.setProperty('--ry', `${x * 34}deg`); n.style.setProperty('--rx', `${-y * 26}deg`); n.style.setProperty('--mx', `${50 + x * 160}%`); n.style.setProperty('--my', `${40 + y * 160}%`); }; addEventListener('pointermove', mv, { passive: true }); return () => removeEventListener('pointermove', mv); }, [tilt]);
  const words = (name.trim() || yourName(lang)).toUpperCase().split(/\s+/), lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words, longest = Math.max(...lines.map(l => l.length)), fs = Math.min(lines.length > 1 ? 19 : 25, 176 / Math.max(4, longest)), bars = [...(code ?? 'WORLDWIDE27'), ...(code ?? 'WORLDWIDE27')].flatMap(ch => [(ch.charCodeAt(0) % 3) + 1, (ch.charCodeAt(0) % 2) + 1, ((ch.charCodeAt(0) >> 2) % 3) + 1]);
  const rule = '1px solid color-mix(in srgb, currentColor 26%, transparent)', side = (cc: string, town: string, at: string, end = false) => <div className={`min-w-0 ${end ? 'text-right' : ''}`}><b className={`flex items-center ${end ? 'justify-end' : ''}`} style={{ gap: '1.5cqw', fontSize: '4.5cqw', lineHeight: 1.2 }}>{cc && <Flag cc={cc} w={15} />}<span className="truncate">{town}</span></b><span className="block whitespace-nowrap font-code" style={{ fontSize: '2.75cqw', marginTop: '.7cqw', opacity: 0.78 }}>{at}</span></div>;
  return (
    <div ref={el} className={`pass text-left ${className}`} data-level={look} style={{ ['--w' as string]: typeof w === 'number' ? `${w}px` : w }} role="img" aria-label={`Pass of ${name || 'a new creator'}, ${lv.name}${c ? `, ${c.name}` : ''}`}>
      {strap && <i className="strap" style={runs.length > 1 ? { background: `linear-gradient(90deg, rgb(0 0 0 / .5), transparent 25% 75%, rgb(0 0 0 / .5)), linear-gradient(90deg, ${runs.map((x, i) => `${ACCENT[x]} ${(i / runs.length) * 100}% ${((i + 1) / runs.length) * 100}%`).join(', ')})` } : undefined} />}
      <div className="face flex flex-col" style={{ padding: '6cqw' }}>
        <canvas ref={cv} width={1200} height={1080} className="absolute inset-x-0 -z-0 w-full" style={{ top: '11.5cqw', maskImage: 'linear-gradient(180deg, transparent, #000 7%, #000 62%, transparent 92%)' }} />
        <i className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black" style={{ top: '3.6cqw', width: '17cqw', height: '3.4cqw', boxShadow: 'inset 0 1px 3px #000, 0 1px 0 rgb(255 255 255 / .3)' }} />
        <div className="relative flex items-center justify-between font-semibold" style={{ fontSize: '3.9cqw', marginTop: '3.4cqw' }}><span>NIBIRU Worldwide</span><span>2027</span></div>
        <div className="name big relative mt-auto" style={{ fontSize: `${fs}cqw`, lineHeight: 0.95 }}>{lines.map((l, i) => <div key={i} className="whitespace-nowrap">{l}</div>)}</div>
        <div className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center" style={{ marginTop: '3cqw', gap: '2.4cqw' }}>{c ? side(c.cc, c.name, coords(c)) : side('', passWords(lang)[0], passWords(lang)[1])}<span className="flex flex-col items-center font-semibold" style={{ fontSize: '3.1cqw', lineHeight: 1.1 }}><span className="tab whitespace-nowrap">{c ? `${num(kmToFestival(c), lang)} km` : ''}</span><i className="relative block" style={{ width: '15cqw', height: 0, marginTop: '1.5cqw', borderTop: '.6cqw dotted currentColor' }}><i className="absolute rounded-full" style={{ right: '-.8cqw', top: '-1.5cqw', width: '2.4cqw', height: '2.4cqw', background: 'var(--key)' }} /></i></span>{side('RO', BEACH.name, coords(BEACH), true)}</div>
        <div className="relative flex items-center justify-between" style={{ marginTop: '3.2cqw', paddingTop: '3cqw', borderTop: rule, gap: '2cqw' }}>
          <div className="min-w-0" style={{ fontSize: '4.2cqw', lineHeight: 1.25 }}><b className="block truncate font-semibold">{lv.name}{code && <span className="font-code" style={{ opacity: 0.75, marginLeft: '2cqw', fontSize: '3.7cqw', fontWeight: 500 }}>{code}</span>}</b><span className="block truncate" style={{ opacity: 0.78, fontSize: runs.length > 2 ? '3.1cqw' : '3.5cqw' }}>{runs.length > 1 ? runs.map(x => WORLDS[x]).join(runs.length > 2 ? ' / ' : ', ') : ev === 'gr' ? 'Global Records' : `${e.name.replace(/ \d{4}$/, '')}, ${dates(lang, e.from, e.to)}`}</span></div>
          <div className="big shrink-0" style={{ fontSize: '10.5cqw', lineHeight: 0.9, color: 'var(--key)' }}>{spot === 0 ? <Icon n="lock" s={22} className="block !size-[.86em]" /> : <>{String(spot ?? 1).padStart(2, '0')}<span style={{ opacity: 0.45 }}>/10</span></>}</div>
        </div>
        {!small && <span className="relative flex w-full justify-between" style={{ height: '4.6cqw', marginTop: '3cqw' }} aria-hidden>{bars.slice(0, 54).map((b, i) => <i key={i} style={{ width: `${b * 0.42}cqw`, background: 'currentColor' }} />)}</span>}
      </div>
      <i className="foil" />
    </div>
  );
}
