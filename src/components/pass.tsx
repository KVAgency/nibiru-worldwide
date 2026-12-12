'use client';
// The all-access pass. The map on it is the creator's own region at night, from the same satellite picture as the globe,
// with the road from their city to the beach.
import { useEffect, useRef } from 'react';
import { CITIES, kmToFestival } from '@/lib/geo';
import { LEVELS } from '@/lib/brand';
import { num } from '@/lib/i18n';
import { passWords } from '@/lib/site';
import type { Lang } from '@/lib/geo';
import { Flag } from './ui';

const HOME = { lat: 43.95, lng: 28.64 };
let pics: Promise<[HTMLImageElement, HTMLImageElement]> | undefined;
const pic = (u: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
const load = () => (pics ??= Promise.all([pic('/earth/earth-night.webp'), pic('/earth/relief.webp')]));

export async function dotMap(cv: HTMLCanvasElement, city: { lat: number; lng: number } | undefined, dark: boolean, accent: string, cols = 62) {
  const [night, relief] = await load(), g = cv.getContext('2d')!, W = cv.width, H = cv.height, c = city ?? { lat: 49, lng: 8 }, far = Math.max(Math.abs(c.lng - HOME.lng), Math.abs(c.lat - HOME.lat) * (W / H), 9) * 1.5;
  const sx = Math.min(300, far), sy = (sx * H) / W, lng0 = (c.lng + HOME.lng) / 2 - sx / 2, lat0 = Math.min(84, (c.lat + HOME.lat) / 2 + sy * 0.5), rows = Math.round((cols * H) / W), t = document.createElement('canvas'); t.width = cols; t.height = rows; const tg = t.getContext('2d', { willReadFrequently: true })!; tg.imageSmoothingQuality = 'high';
  const crop = (im: HTMLImageElement) => { const k = im.width / 360; tg.clearRect(0, 0, cols, rows); tg.drawImage(im, (lng0 + 180) * k, (90 - lat0) * k, sx * k, sy * k, 0, 0, cols, rows); return tg.getImageData(0, 0, cols, rows).data; };
  const a = crop(night), b = crop(relief), u = W / cols, ink = dark ? '0,0,0' : '255,255,255'; g.clearRect(0, 0, W, H);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = (y * cols + x) * 4, land = b[i + 1] < 120, lit = Math.max(0, (Math.max(a[i], a[i + 1]) - a[i + 2] * 0.45 - 18) / 150); if (!land && lit < 0.25) continue; const r = u * (0.17 + Math.min(0.3, lit * 0.5)); g.fillStyle = `rgba(${ink},${Math.min(0.95, (dark ? 0.2 : 0.16) + lit * 1.1)})`; g.beginPath(); g.arc((x + 0.5) * u, (y + 0.5) * u, r, 0, 7); g.fill(); }
  const pt = (p: { lat: number; lng: number }): [number, number] => [((p.lng - lng0) / sx) * W, ((lat0 - p.lat) / sy) * H], [x2, y2] = pt(HOME), col = dark ? '#000' : accent; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = u * 0.62; g.lineCap = 'round'; if (!dark) { g.shadowColor = accent; g.shadowBlur = u * 3; }
  if (city) { const [x1, y1] = pt(city); g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - Math.hypot(x2 - x1, y2 - y1) * 0.28, x2, y2); g.stroke(); g.beginPath(); g.arc(x1, y1, u * 1.1, 0, 7); g.fill(); }
  g.beginPath(); g.arc(x2, y2, u * 1.35, 0, 7); g.fill(); g.lineWidth = u * 0.35; g.beginPath(); g.arc(x2, y2, u * 2.7, 0, 7); g.stroke(); g.shadowBlur = 0;
}

export type PassData = { name: string; city?: number; spot?: number; code?: string; level: number; lang?: Lang };
export function Pass({ name, city, spot, code, level, look = level, lang = 'en', w = 320, strap = true, tilt = true, className = '' }: PassData & { look?: number; w?: number | string; strap?: boolean; tilt?: boolean; className?: string }) {
  const el = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), c = city === undefined ? undefined : CITIES[city], lv = LEVELS[level - 1], dark = look > 1;
  useEffect(() => { if (cv.current) dotMap(cv.current, c, dark, getComputedStyle(cv.current).getPropertyValue('--a').trim() || '#14ff2c').catch(() => {}); }, [c, dark]);
  useEffect(() => { const n = el.current; if (!n || !tilt || !matchMedia('(hover: hover)').matches) return; const mv = (ev: PointerEvent) => { const r = n.getBoundingClientRect(), x = (ev.clientX - r.left - r.width / 2) / innerWidth, y = (ev.clientY - r.top - r.height / 2) / innerHeight; n.style.setProperty('--ry', `${x * 34}deg`); n.style.setProperty('--rx', `${-y * 26}deg`); n.style.setProperty('--mx', `${50 + x * 160}%`); n.style.setProperty('--my', `${40 + y * 160}%`); }; addEventListener('pointermove', mv, { passive: true }); return () => removeEventListener('pointermove', mv); }, [tilt]);
  const words = (name.trim() || 'Your name').toUpperCase().split(/\s+/), lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : words, longest = Math.max(...lines.map(l => l.length)), fs = Math.min(25, 188 / Math.max(4, longest)), bars = [...(code ?? 'WORLDWIDE27')].flatMap(ch => [(ch.charCodeAt(0) % 3) + 1, (ch.charCodeAt(0) % 2) + 1, ((ch.charCodeAt(0) >> 2) % 3) + 1]);
  return (
    <div ref={el} className={`pass text-left ${className}`} data-level={look} style={{ ['--w' as string]: typeof w === 'number' ? `${w}px` : w }} role="img" aria-label={`Pass of ${name || 'a new creator'}, ${lv.name}${c ? `, ${c.name}` : ''}`}>
      {strap && <i className="strap" />}
      <div className="face flex flex-col" style={{ padding: '6cqw' }}>
        <canvas ref={cv} width={700} height={560} className="absolute inset-x-0 -z-0 w-full" style={{ top: '13cqw', maskImage: 'linear-gradient(180deg, #000 52%, transparent 94%)' }} />
        <i className="absolute left-1/2 -translate-x-1/2 rounded-full bg-black" style={{ top: '3.6cqw', width: '17cqw', height: '3.4cqw', boxShadow: 'inset 0 1px 3px #000, 0 1px 0 rgb(255 255 255 / .3)' }} />
        <div className="relative flex items-center justify-between font-semibold" style={{ fontSize: '3.9cqw', marginTop: '3.4cqw' }}><span>NIBIRU Worldwide</span><span>2027</span></div>
        
        <div className="big relative mt-auto" style={{ fontSize: `${fs}cqw`, lineHeight: 0.95 }}>{lines.map((l, i) => <div key={i} className="whitespace-nowrap">{l}</div>)}</div>
        <div className="relative flex items-end justify-between" style={{ marginTop: '3.4cqw' }}>
          <div style={{ fontSize: '4.6cqw', lineHeight: 1.25 }}><b className="flex items-center" style={{ gap: '1.6cqw' }}>{c && <Flag cc={c.cc} w={16} />}{c?.name ?? passWords(lang)[0]}</b><span style={{ opacity: 0.72 }}>{c ? passWords(lang)[2].replace('{n}', num(kmToFestival(c), lang)) : passWords(lang)[1]}</span></div>
          <div className="big" style={{ fontSize: '10.5cqw', lineHeight: 0.9, color: 'var(--key)' }}>{String(spot ?? 1).padStart(2, '0')}<span style={{ opacity: 0.45 }}>/10</span></div>
        </div>
        <div className="flex items-center justify-between" style={{ marginTop: '3.6cqw', paddingTop: '3.2cqw', borderTop: '1px solid color-mix(in srgb, currentColor 24%, transparent)' }}>
          <span className="font-semibold" style={{ fontSize: '4.4cqw' }}>{lv.name}<span className="font-code" style={{ opacity: 0.7, marginLeft: '2.5cqw', fontSize: '4cqw' }}>{code ?? ''}</span></span>
          <span className="flex" style={{ height: '6.4cqw', gap: '0.45cqw' }}>{bars.slice(0, 22).map((b, i) => <i key={i} style={{ width: `${b * 0.42}cqw`, background: 'currentColor' }} />)}</span>
        </div>
      </div>
      <i className="foil" />
    </div>
  );
}
