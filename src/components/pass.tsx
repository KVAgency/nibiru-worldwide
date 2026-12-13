'use client';
// The all-access pass. The map on it is the creator's own part of the world, with the way from their city to the beach.
import { town } from '@/lib/towns';
import { useEffect, useRef } from 'react';
import { CITIES, kmToFestival } from '@/lib/geo';
import { ACCENT, LEVELS, PHOTO, WORLDS, type World } from '@/lib/brand';
import { num, tr } from '@/lib/i18n';
import { routeMap } from '@/lib/route-map';
import { passWords } from '@/lib/site';
import type { Lang } from '@/lib/geo';
import { aw } from '@/lib/app-words';
import { Copy, Flag, Icon } from './ui';

/** One address for every festival a creator posts for, and the way to the songs. */
export function Pages({ lang, host, pages, songs }: { lang: Lang; host: string; pages: { w: World; path: string }[]; songs: boolean }) {
  const full = (x: string) => `${host.startsWith('localhost') ? 'http' : 'https'}://${host}/${x}`;
  return <div className="rows">{pages.map(x => <div key={x.w} data-world={x.w} className="flex items-center gap-4 py-3.5 first:pt-0"><div className="min-w-0 flex-1"><b className="block text-[16px] font-semibold text-a">{WORLDS[x.w]}</b><span className="mt-0.5 block break-all font-code text-[15px] leading-snug">{host}/<span className="font-semibold">{x.path}</span></span></div><Copy text={full(x.path)} label={aw(lang, 'copy')} done={aw(lang, 'copied')} className="btn ghost s shrink-0" /></div>)}{songs && <div data-world="gr" className="flex items-center gap-4 py-3.5 last:pb-0"><b className="min-w-0 flex-1 text-[16px] font-semibold text-a">{WORLDS.gr}</b><a href="/app/songs" className="btn ghost s shrink-0"><Icon n="music" s={16} />{aw(lang, 'songs')}</a></div>}</div>;
}

/** The first words of the name field: Your name, Numele tău, Il tuo nome. */
export const yourName = (l: Lang) => tr(l, 'ph').split(' ').slice(0, l === 'it' ? 3 : 2).join(' ');
export type PassData = { name: string; city?: number; spot?: number; code?: string; level: number; lang?: Lang; ev?: string; runs?: World[] };
export function Pass({ name, city, spot, code, level, look = level, lang = 'en', runs = [], w = 320, strap = true, tilt = true, className = '' }: PassData & { look?: number; w?: number | string; strap?: boolean; tilt?: boolean; className?: string }) {
  const el = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), c = city === undefined ? undefined : CITIES[city], lv = LEVELS[level - 1], pin = PHOTO[name];
  useEffect(() => { const v = cv.current; if (!v) return; const tiny = v.clientWidth > 0 && v.clientWidth < 215, css = getComputedStyle(v), key = css.getPropertyValue('--key').trim(), land = css.getPropertyValue('--land').trim() || undefined; routeMap(v, c, { land, accent: key || css.getPropertyValue('--a').trim() || '#14ff2c', at: [0.17, 0.18, 0.83, 0.54], pin, names: !tiny, say: x => town(x, lang) }).catch(() => {}); }, [c, look, pin, runs[0], lang]);
  useEffect(() => { const n = el.current; if (!n || !tilt || !matchMedia('(hover: hover)').matches) return; const mv = (ev: PointerEvent) => { const r = n.getBoundingClientRect(), x = (ev.clientX - r.left - r.width / 2) / innerWidth, y = (ev.clientY - r.top - r.height / 2) / innerHeight; n.style.setProperty('--ry', `${x * 34}deg`); n.style.setProperty('--rx', `${-y * 26}deg`); n.style.setProperty('--mx', `${50 + x * 160}%`); n.style.setProperty('--my', `${40 + y * 160}%`); }; addEventListener('pointermove', mv, { passive: true }); return () => removeEventListener('pointermove', mv); }, [tilt]);
  const words = (name.trim() || yourName(lang)).toUpperCase().split(/\s+/), lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words, longest = Math.max(...lines.map(l => l.length)), fs = Math.min(lines.length > 1 ? 23 : 25, 176 / Math.max(4, longest)), bars = [...(code ?? 'WORLDWIDE27')].flatMap(ch => [(ch.charCodeAt(0) % 3) + 1, (ch.charCodeAt(0) % 2) + 1, ((ch.charCodeAt(0) >> 2) % 3) + 1]);
  return (
    <div ref={el} className={`pass text-left ${className}`} data-level={look} style={{ ['--w' as string]: typeof w === 'number' ? `${w}px` : w }} role="img" aria-label={`Pass of ${name || 'a new creator'}, ${lv.name}${c ? `, ${c.name}` : ''}`}>
      {strap && <i className="strap" style={runs.length > 1 ? { background: `linear-gradient(90deg, rgb(0 0 0 / .5), transparent 25% 75%, rgb(0 0 0 / .5)), linear-gradient(90deg, ${runs.map((x, i) => `${ACCENT[x]} ${(i / runs.length) * 100}% ${((i + 1) / runs.length) * 100}%`).join(', ')})` } : undefined} />}
      <div className="face flex flex-col" style={{ padding: '6cqw' }}>
        <canvas ref={cv} width={1200} height={1080} className="absolute inset-x-0 -z-0 w-full" style={{ top: '11.5cqw', maskImage: 'linear-gradient(180deg, transparent, #000 7%, #000 56%, transparent 84%)' }} />
        <i className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black" style={{ top: '3.6cqw', width: '17cqw', height: '3.4cqw', boxShadow: 'inset 0 1px 3px #000, 0 1px 0 rgb(255 255 255 / .3)' }} />
        <div className="relative flex items-center justify-between font-semibold" style={{ fontSize: '3.9cqw', marginTop: '3.4cqw' }}><span>NIBIRU Worldwide</span><span>2027</span></div>
        <div className="name big relative mt-auto" style={{ fontSize: `${fs}cqw`, lineHeight: 0.95 }}>{lines.map((l, i) => <div key={i} className="whitespace-nowrap">{l}</div>)}</div>
        <div className="relative flex items-end justify-between" style={{ marginTop: '3.4cqw', gap: '3cqw' }}>
          <div className="min-w-0" style={{ fontSize: '4.6cqw', lineHeight: 1.25 }}><b className="flex items-center" style={{ gap: '1.6cqw' }}>{c && <span className="contents [&>img]:!h-auto [&>img]:!w-[5cqw] [&>img]:!rounded-[.8cqw]"><Flag cc={c.cc} w={16} /></span>}<span className="truncate">{c ? town(c.name, lang) : passWords(lang)[0]}</span></b><span className="block truncate" style={{ opacity: 0.72 }}>{c ? passWords(lang)[2].replace('{n}', num(kmToFestival(c), lang)) : passWords(lang)[1]}</span></div>
          <div className="big shrink-0" style={{ fontSize: '10.5cqw', lineHeight: 0.9, color: 'var(--key)' }}>{spot === 0 ? <Icon n="lock" s={22} className="block !size-[.86em]" /> : (spot ?? 1) > 10 ? <>#{spot}</> : <>{String(spot ?? 1).padStart(2, '0')}<span style={{ opacity: 0.45 }}>/10</span></>}</div>
        </div>
        <div className="relative flex items-center justify-between" style={{ marginTop: '3.6cqw', paddingTop: '3.2cqw', gap: '2cqw' }}>
          <i className="tear" aria-hidden />
          <span className="min-w-0 truncate font-semibold" style={{ fontSize: '4.4cqw' }}>{lv.name}{code && <span className="font-code" style={{ opacity: 0.7, marginLeft: '2.5cqw', fontSize: '4cqw', fontWeight: 500 }}>{code}</span>}</span>
          <span className="flex shrink-0" style={{ height: '6.4cqw', gap: '0.45cqw' }} aria-hidden>{bars.slice(0, code && lv.name.length + code.length > 20 ? 14 : 22).map((b, i) => <i key={i} style={{ width: `${b * 0.42}cqw`, background: 'currentColor' }} />)}</span>
        </div>
      </div>
      <i className="foil" />
      <i className="cut" aria-hidden /><i className="cut r" aria-hidden />
    </div>
  );
}
