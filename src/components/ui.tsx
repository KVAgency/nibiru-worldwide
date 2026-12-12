'use client';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { LANGS, LANG_NAME, type Lang } from '@/lib/geo';
import { PHOTO } from '@/lib/brand';

const did = new Set<string>();
/** Runs once per page load, so a visit is never counted twice. */
export const once = (key: string, f: () => unknown) => { if (!did.has(key)) { did.add(key); f(); } };
export async function act<T = any>(type: string, data: object = {}): Promise<T & { error?: string }> {
  try { const r = await fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type, ...data }) }); return await r.json(); }
  catch { return { error: 'No connection. Check your internet and try again.' } as T & { error?: string }; }
}
/** Reads a URL again every few seconds and keeps the last good answer when the connection drops. */
export function useLive<T = any>(url: string | null, every: number) {
  const [data, set] = useState<T | null>(null), [error, setError] = useState(''), seq = useRef(0);
  const load = useCallback(async () => {
    if (!url) return; const n = ++seq.current;
    try { const r = await fetch(url, { cache: 'no-store' }), j = await r.json(); if (n !== seq.current) return; if (r.ok) { set(j); setError(''); } else setError(j.error ?? 'Could not load'); } catch { setError('No connection. Showing the last numbers.'); }
  }, [url]);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, every), v = () => { if (!document.hidden) load(); }; document.addEventListener('visibilitychange', v); return () => { clearInterval(t); document.removeEventListener('visibilitychange', v); }; }, [load, every]);
  return { data, error, reload: load };
}
/** A number that runs to its new value instead of jumping. */
export function Count({ n, f = (x: number) => Math.round(x).toLocaleString('en-GB'), className = '' }: { n: number; f?: (x: number) => string; className?: string }) {
  const [v, set] = useState(n), from = useRef(n);
  useEffect(() => { const a = from.current, t0 = performance.now(); if (a === n) return; let raf = 0; const go = (t: number) => { const p = Math.min(1, (t - t0) / 700), x = a + (n - a) * (1 - Math.pow(1 - p, 3)); set(x); from.current = x; if (p < 1) raf = requestAnimationFrame(go); else from.current = n; }; raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf); }, [n]);
  return <span className={`tab ${className}`}>{f(v)}</span>;
}
export function Copy({ text, label = 'Copy', done = 'Copied', className = 'btn ghost s' }: { text: string; label?: React.ReactNode; done?: string; className?: string }) {
  const [ok, set] = useState(false);
  return <button type="button" className={className} onClick={async () => { try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } set(true); setTimeout(() => set(false), 1500); }}>{ok ? <><Icon n="check" s={16} />{done}</> : label}</button>;
}
export function LangPick({ lang, className = '' }: { lang: Lang; className?: string }) {
  return <select aria-label="Language" value={lang} className={`pick min-h-10 rounded-full bg-white/[.06] pl-4 text-[14px] font-medium ${className}`} onChange={ev => { document.cookie = `ww_lang=${ev.target.value};path=/;max-age=31536000;samesite=lax`; const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u); }}>{LANGS.map(l => <option key={l} value={l}>{LANG_NAME[l]}</option>)}</select>;
}
export const ago = (t: number, now: number) => { const s = Math.max(0, Math.round((now - t) / 1000)); return s < 5 ? 'now' : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)} min` : s < 86400 ? `${Math.floor(s / 3600)} h` : `${Math.floor(s / 86400)} d`; };

const PATH: Record<string, string> = { plane: 'M12 2.800c1 0 1.500 1.300 1.500 2.700v4l7.500 4.500v2l-7.500-2.300v3.800l2.300 1.700v1.500L12 19.600l-3.800 1.100v-1.500l2.300-1.700v-3.800L3 16v-2l7.500-4.500v-4c0-1.400.5-2.700 1.500-2.700z', train: 'M8 3.500h8a3 3 0 0 1 3 3V14a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6.500a3 3 0 0 1 3-3zM5 10.500h14M9 13.800h.01M15 13.800h.01M8.500 17l-2 3.500M15.500 17l2 3.500', out: 'M8 5h11v11M19 5 6 18', ticket: 'M3 8.5V6h18v2.5a3.5 3.5 0 0 0 0 7V18H3v-2.5a3.5 3.5 0 0 0 0-7M14.5 6v12', up: 'M12 19.5V5M5.5 11 12 4.5 18.5 11', repost: 'M4 10V8.5A3.5 3.5 0 0 1 7.5 5H18M15 2l3 3-3 3M20 14v1.5a3.5 3.5 0 0 1-3.5 3.5H6M9 22l-3-3 3-3', percent: 'M18.5 5.5l-13 13M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4M16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4', door: 'M14 4h5v16h-5M4 12h11M11 8l4 4-4 4', mic: 'M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 0 0-7 0v5A3.5 3.5 0 0 0 12 15M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.500M8.5 21.500h7', star: 'M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1.050 5.850L12 16.800l-5.250 2.850L7.800 13.800 3.500 9.700l5.900-.800z',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7', play: 'M7 4.5v15l12-7.5z', film: 'M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4', flag: 'M5 21V4h13l-3 4.5L18 13H5', trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8', music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', users: 'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 20v-1.5a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2zM17 14.5h.01', user: 'M20 21v-1.5a4.5 4.5 0 0 0-4.5-4.5h-7A4.5 4.5 0 0 0 4 19.5V21M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', send: 'M21 3 10 14M21 3l-7 18-4-7-7-4z', mail: 'M3 5h18v14H3zM3 6l9 7 9-7', bolt: 'M13 2 4 14h7l-1 8 9-12h-7z', spark: 'M12 3l2 6.5L20.5 12 14 14.5 12 21l-2-6.5L3.5 12 10 9.5z', gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 13.5a7.8 7.8 0 0 0 0-3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.6-1.5L14 2.5h-4l-.4 2.5A7.6 7.6 0 0 0 7 6.5l-2.4-1-2 3.4 2 1.6a7.8 7.8 0 0 0 0 3l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.6 1.5l.4 2.5h4l.4-2.5a7.6 7.6 0 0 0 2.6-1.5l2.4 1 2-3.4z',
  check: 'M4 12.5 9.5 18 20 6.5', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', x: 'M5 5l14 14M19 5 5 19', plus: 'M12 5v14M5 12h14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', bell: 'M18 9a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10 21h4', down: 'M12 4v12M6 11l6 6 6-6M4 21h16', chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', right: 'm9 5 7 7-7 7', menu: 'M4 7h16M4 12h16M4 17h16', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.5 2', ad: 'M3 10v4h4l7 4V6l-7 4zM18 9a4 4 0 0 1 0 6', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2',
};
export function Icon({ n, s = 20, className = '' }: { n: keyof typeof PATH | string; s?: number; className?: string }) { return <svg width={s} height={s} viewBox="0 0 24 24" fill={n === 'play' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden><path d={PATH[n]} /></svg>; }
export function Flag({ cc, w = 20 }: { cc: string; w?: number }) { return <img src={`/flags/${cc}.svg`} alt={cc} width={w} height={Math.round((w * 2) / 3)} className="inline-block shrink-0 rounded-[3px]" loading="lazy" />; }
const PAIR = ['#14ff2c,#0a7d52', '#ff9fdb,#8b3fd1', '#8fd6ff,#3357e0', '#ffd166,#e2572b', '#c6a4ff,#5a2fd0', '#7cf5d0,#0f7a9c', '#ff8f70,#c21f5b', '#f5f7fa,#7c828c'];
export const hue = (s: string) => PAIR[[...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % PAIR.length];
export function Face({ name, s = 36 }: { name: string; s?: number }) { if (PHOTO[name]) return <img src={PHOTO[name]} alt="" width={s} height={s} className="inline-block shrink-0 rounded-full object-cover" style={{ width: s, height: s }} />; const [a, b] = hue(name).split(','); return <span className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white" style={{ width: s, height: s, fontSize: s * 0.36, background: `linear-gradient(150deg, color-mix(in oklab, ${a} 16%, #4b5059), color-mix(in oklab, ${b} 14%, #15171b))`, boxShadow: 'inset 0 0 0 1px rgb(255 255 255/.14)' }} aria-hidden>{name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span>; }

let pen: CanvasRenderingContext2D | null = null;
export type Name = { name: string; tickets: number; me?: boolean; real?: boolean; code?: string };
/** The creator line-up: more tickets, bigger name. Every row is set to the full width, like a festival poster. */
export function Poster({ rows, plan = [1, 2, 3, 4, 5, 6, 7], className = '' }: { rows: Name[]; plan?: number[]; className?: string }) {
  const [fam, setFam] = useState('');
  useLayoutEffect(() => { const f = getComputedStyle(document.documentElement).getPropertyValue('--font-anton').trim(); if (f) document.fonts.load(`400 100px ${f}`, 'AĂŐ').then(() => setFam(f)); }, []);
  const width = (s: string) => { if (!fam) return s.length * 45; pen ??= document.createElement('canvas').getContext('2d'); if (!pen) return s.length * 45; pen.font = `400 100px ${fam}`; return pen.measureText(s).width; };
  let y = 0, at = 0; const out: React.ReactNode[] = [];
  plan.forEach((n, r) => {
    const part = rows.slice(at, at + n); at += n; if (!part.length) return;
    const ws = part.map(p => width(p.name.toUpperCase())), gap = 46, sum = ws.reduce((a, b) => a + b, 0) + gap * (part.length - 1), fs = Math.min(r === 0 ? 260 : 150, (1000 / sum) * 100); let x = (1000 - (sum * fs) / 100) / 2; y += fs * 0.88;
    part.forEach((p, i) => { const w = (ws[i] * fs) / 100; out.push(<text key={p.code ?? `${p.name}${at}${i}`} x={x} y={y} fontSize={fs} textLength={w} lengthAdjust="spacingAndGlyphs" fill={p.me || p.real ? 'var(--a)' : '#fff'}><title>{`${p.name}: ${p.tickets} tickets`}</title>{p.name.toUpperCase()}</text>); x += w; if (i < part.length - 1) out.push(<path key={`s${at}${i}`} d={`M${x + (gap * fs) / 200 - fs * 0.09} ${y - fs * 0.5}h${fs * 0.18}l${-fs * 0.09} ${fs * 0.17}z`} fill="var(--a)" />); x += (gap * fs) / 100; });
    y += Math.max(9, fs * 0.17);
  });
  return <svg viewBox={`0 0 1000 ${Math.max(40, Math.round(y))}`} className={`block w-full ${className}`} style={{ fontFamily: 'var(--font-big)' }} role="img" aria-label={`Line-up: ${rows.slice(0, 10).map(r => `${r.name} ${r.tickets}`).join(', ')}`}>{out}</svg>;
}
/** Footage card: loads only when it is near the screen, plays only when it is on it. */
/** A silent film that plays only while it is on screen. `first`: the top of a page, its still picture is sent with the page. Phones get a lighter file. */
export function Film({ src, className = '', start = 0, first }: { src: string; className?: string; start?: number; first?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => { const v = ref.current; if (!v) return; v.muted = true; const still = matchMedia('(prefers-reduced-motion: reduce)').matches, io = new IntersectionObserver(([x]) => { if (x.isIntersecting && !still) { if (!v.src) { v.src = `/footage/${innerWidth < 700 ? 'phone/' : ''}${src}.mp4`; if (start) v.currentTime = start; } v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '120px' }), near = new IntersectionObserver(([x]) => { if (x.isIntersecting) { v.poster = `/footage/${src}.jpg`; near.disconnect(); } }, { rootMargin: '700px' }); io.observe(v); near.observe(v); return () => { io.disconnect(); near.disconnect(); }; }, [src, start]);
  return <video ref={ref} muted loop playsInline preload="none" poster={first ? `/footage/${src}.jpg` : undefined} className={`object-cover ${className}`} aria-hidden />;
}
