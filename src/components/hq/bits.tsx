'use client';
// Parts every team screen uses: numbers, charts, drawers, switches.
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import { Icon, useLive } from '@/components/ui';
import { LEVELS } from '@/lib/brand';
import { short } from '@/lib/i18n';

export type Ctx = { world: '' | 'bp' | 'nb'; real: boolean; go: (section: string) => void; person: (code: string) => void; pulse: () => void; locked: boolean; origin: string };
export const Hq = createContext<Ctx>(null as unknown as Ctx);
export const useHq = () => useContext(Hq);
/** Reads one part of the team data again every few seconds, for the chosen world, with or without the sample world. */
export function usePart<T = any>(part: string | null, extra = '', every = 5000) { const { world, real } = useHq(); return useLive<T>(part && `/api/live?part=${part}${world && `&world=${world}`}${real ? '&real=1' : ''}${extra}`, every); }

// Chart colours, checked for colour blindness on the dark panel. Each world keeps its colour on every chart.
export const INK: Record<string, string> = { bp: '#19b23a', nb: '#e0559f', gr: '#3d8fe0' };
export const eur0 = (n: number) => '€' + Math.round(n).toLocaleString('en-GB');
export const eur2 = (n: number) => '€' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const n0 = (n: number) => Math.round(n).toLocaleString('en-GB');
export const pct1 = (x: number) => (x * 100).toFixed(1);

/* ---------- small controls ---------- */
/** One question to Claude. Answers with the result or with { error }. */
export const askAI = (data: object): Promise<any> => fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) }).then(x => x.json()).catch(() => ({ error: 'No connection. Try again.' }));
export const toast = (text: string, bad = false) => dispatchEvent(new CustomEvent('hq-toast', { detail: { text, bad } }));
export function Toasts() {
  const [list, set] = useState<{ id: number; text: string; bad: boolean }[]>([]);
  useEffect(() => { let n = 0; const on = (ev: Event) => { const id = ++n, d = (ev as CustomEvent).detail; set(l => [...l.slice(-2), { id, ...d }]); setTimeout(() => set(l => l.filter(x => x.id !== id)), d.bad ? 5200 : 3000); }; addEventListener('hq-toast', on); return () => removeEventListener('hq-toast', on); }, []);
  return <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex flex-col items-center gap-2 px-4 md:bottom-8" role="status">{list.map(t => <div key={t.id} className="pop glass flex items-center gap-3 rounded-full py-2.5 pl-3 pr-5 text-[15px] font-medium"><span className={`grid size-7 place-items-center rounded-full ${t.bad ? 'bg-bad/20 text-[#ff9c9c]' : 'bg-a text-on'}`}><Icon n={t.bad ? 'x' : 'check'} s={16} /></span>{t.text}</div>)}</div>;
}
export function Seg<T extends string>({ value, set, items, label, className = '' }: { value: T; set: (v: T) => void; items: [T, React.ReactNode, (number | string)?][]; label: string; className?: string }) {
  return <div role="group" aria-label={label} className={`noscroll flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-white/[.05] p-1 ${className}`}>{items.map(([v, name, n]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => set(v)} className={`flex min-h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[14.5px] font-medium transition-colors ${v === value ? 'bg-white text-black' : 'text-soft hover:text-white'}`}>{name}{n !== undefined && <span className={`tab text-[13px] ${v === value ? 'text-black/55' : 'text-dim'}`}>{n}</span>}</button>)}</div>;
}
export function Switch({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: React.ReactNode }) {
  return <button type="button" role="switch" aria-checked={on} onClick={() => set(!on)} className="inline-flex min-h-10 items-center gap-2.5 text-left text-[14px] font-medium text-soft hover:text-white"><span className={`relative h-[22px] shrink-0 w-[38px] rounded-full transition-colors ${on ? 'bg-a' : 'bg-white/15'}`}><i className={`absolute top-[3px] size-4 rounded-full transition-all ${on ? 'left-[19px] bg-black' : 'left-[3px] bg-white'}`} /></span>{label}</button>;
}
export function Drawer({ open, onClose, label, w = 600, children }: { open: boolean; onClose: () => void; label: string; w?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} aria-label={label} onClose={onClose} onClick={ev => { if (ev.target === ref.current) onClose(); }} className="drawer" style={{ ['--dw' as string]: `${w}px` }}>{open && <div className="relative min-h-full"><button type="button" aria-label="Close" onClick={onClose} className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full bg-black/50 text-soft backdrop-blur hover:text-white"><Icon n="x" /></button>{children}</div>}</dialog>;
}
export function Sheet({ open, onClose, label, w = 640, children }: { open: boolean; onClose: () => void; label: string; w?: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} aria-label={label} onClose={onClose} onClick={ev => { if (ev.target === ref.current) onClose(); }} className="sheet" style={{ ['--dw' as string]: `${w}px` }}>{open && children}</dialog>;
}
export function Head({ title, children, sub }: { title: string; sub?: React.ReactNode; children?: React.ReactNode }) { return <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4"><div><h1 className="big text-[38px] md:text-[46px]">{title}</h1>{sub && <p className="mt-2 text-[15px] text-soft">{sub}</p>}</div><div className="flex flex-wrap items-center gap-3">{children}</div></header>; }
export const Empty = ({ icon = 'search', title, children }: { icon?: string; title: string; children?: React.ReactNode }) => <div className="grid place-items-center rounded-[18px] border border-dashed border-edge2 px-6 py-16 text-center"><span className="grid size-12 place-items-center rounded-full bg-white/[.06] text-soft"><Icon n={icon} /></span><p className="mt-4 text-[17px] font-semibold">{title}</p>{children && <div className="mt-2 max-w-md text-[15px] text-soft">{children}</div>}</div>;
export const Wait = ({ h = 320 }: { h?: number }) => <div className="animate-pulse rounded-[18px] bg-white/[.035]" style={{ height: h }} />;
export const Err = ({ text }: { text: string }) => (text ? <p className="mb-4 rounded-xl bg-bad/10 px-4 py-2.5 text-[14px] text-[#ff9c9c]" role="alert">{text}</p> : null);

/* ---------- people ---------- */
const MAT = ['', 'linear-gradient(135deg,#3b3f47,#15161a)', 'linear-gradient(135deg,color-mix(in oklab,var(--a),#fff 25%),color-mix(in oklab,var(--a),#000 25%))', 'linear-gradient(135deg,#f5f7fa,#8d939b)', 'linear-gradient(135deg,#ffe9a6,#b8791f)', 'linear-gradient(135deg,#ff9de6,#7fe3ff 45%,#fff59d)'];
export const Swatch = ({ n, s = 12 }: { n: number; s?: number }) => <i className="inline-block shrink-0 rounded-[3px]" style={{ width: s * 0.72, height: s, background: MAT[n], boxShadow: 'inset 0 0 0 1px rgb(255 255 255/.28)' }} />;
/** The public profile behind a username. */
export const profileUrl = (platform: string, handle: string) => (platform === 'TikTok' ? `https://www.tiktok.com/@${handle}` : platform === 'YouTube' ? `https://www.youtube.com/@${handle}` : `https://www.instagram.com/${handle}/`);
export const Level = ({ n }: { n: number }) => <span className="inline-flex items-center gap-2 whitespace-nowrap text-[14px]"><Swatch n={n} s={15} />{LEVELS[n - 1].name}</span>;
export function Score({ v, s = 34 }: { v: number; s?: number }) { const r = s / 2 - 2.5, c = 2 * Math.PI * r; return <span className="relative inline-grid place-items-center" style={{ width: s, height: s }} title={`Score ${v} of 100`}><svg width={s} height={s} className="-rotate-90"><circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="#24262c" strokeWidth="3" /><circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="var(--a)" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(c * v) / 100} ${c}`} /></svg><b className="tab absolute font-semibold" style={{ fontSize: s * 0.36 }}>{v}</b></span>; }
const BRAND: Record<string, React.ReactNode> = {
  TikTok: <path d="M16.6 3c.3 2.3 1.6 3.7 3.9 3.9v2.9c-1.4.1-2.6-.3-3.9-1.1v5.9c0 6.6-7.700 8.2-10.900 3.800-2-2.900-.8-7.900 5.700-8.100v3.100c-.5.100-1 .200-1.500.400-1.400.5-2.200 1.400-2 2.900.4 3 5.800 3.900 5.400-2V3z" fill="currentColor" />,
  Instagram: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3.500" y="3.500" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17" cy="7" r=".6" fill="currentColor" /></g>,
  YouTube: <path d="M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.800 2.500 2.500 0 0 0 1.800 1.800c1.600.4 7.800.4 7.800.4s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.800zM10 15V9l5.200 3z" fill="currentColor" />,
};
export const Plat = ({ p, s = 16, className = '' }: { p: string; s?: number; className?: string }) => <svg width={s} height={s} viewBox="0 0 24 24" className={`shrink-0 ${className}`} role="img" aria-label={p}>{BRAND[p] ?? BRAND.Instagram}</svg>;

/* ---------- charts ---------- */
const nice = (m: number) => { const p = Math.pow(10, Math.floor(Math.log10(Math.max(1, m)))), x = m / p; return (x <= 1 ? 1 : x <= 2 ? 2 : x <= 4 ? 4 : x <= 5 ? 5 : x <= 8 ? 8 : 10) * p; };
const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Europe/Bucharest' });
export type Series = { id: string; name: string; color: string };
/** Tickets per day, stacked. Move over it to read a day. */
export function Days({ data, series, notes = [], h = 250 }: { data: ({ at: number } & Record<string, number>)[]; series: Series[]; notes?: { at: number; text: string }[]; h?: number }) {
  const box = useRef<HTMLDivElement>(null), [W, setW] = useState(820), [i, setI] = useState<number | null>(null), id = useId();
  useEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); return () => ro.disconnect(); }, []);
  const L = 44, R = 10, T = 26, B = 26, n = data.length, sum = data.map(d => series.reduce((a, s) => a + (d[s.id] ?? 0), 0)), top = nice(Math.max(4, ...sum)), x = (k: number) => L + (k / Math.max(1, n - 1)) * (W - L - R), y = (v: number) => T + (1 - v / top) * (h - T - B);
  let base = data.map(() => 0); const layers = series.map(s => { const lo = base, hi = base.map((b, k) => b + (data[k][s.id] ?? 0)); base = hi; return { s, hi, lo }; }), line = (a: number[]) => a.map((v, k) => `${k ? 'L' : 'M'}${x(k).toFixed(1)} ${y(v).toFixed(1)}`).join(''), every = Math.ceil(n / Math.max(2, Math.floor(W / 120)));
  const pick = (ev: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); setI(Math.max(0, Math.min(n - 1, Math.round(((ev.clientX - r.left - L) / (W - L - R)) * (n - 1))))); };
  return (
    <div ref={box} className="relative select-none" style={{ height: h }} onPointerMove={pick} onPointerLeave={() => setI(null)}>
      <svg width={W} height={h} role="img" aria-label={`Tickets per day, ${series.map(s => s.name).join(' and ')}. Highest day ${Math.max(...sum)}.`}>
        {[0, 0.5, 1].map(f => <g key={f}><path d={`M${L} ${y(top * f)}H${W - R}`} stroke="#1f2127" /><text x={L - 10} y={y(top * f) + 4} textAnchor="end" fontSize="12" fill="#7b7f87" className="tab">{n0(top * f)}</text></g>)}
        {data.map((d, k) => (n - 1 - k) % every === 0 && <text key={k} x={x(k)} y={h - 6} textAnchor={k === n - 1 ? 'end' : 'middle'} fontSize="12" fill="#7b7f87">{day(d.at)}</text>)}
        {layers.map(({ s, hi, lo }) => <g key={s.id}><path d={`${line(hi)}${lo.map((v, k) => `L${x(n - 1 - k).toFixed(1)} ${y(lo[n - 1 - k]).toFixed(1)}`).join('')}Z`} fill={s.color} opacity="0.16" /><path d={line(hi)} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" /></g>)}
        {notes.map(t => { const k = data.findIndex(d => d.at === t.at); return k < 0 ? null : <g key={t.text}><text x={x(k) - 8} y={Math.max(12, y(sum[k]) + 4)} textAnchor="end" fontSize="12.500" fill="#d4d7dc" fontWeight="500">{t.text}</text></g>; })}
        {i !== null && <g><path d={`M${x(i)} ${T - 6}V${h - B}`} stroke="#fff" opacity="0.35" />{layers.map(({ s, hi }) => <circle key={s.id} cx={x(i)} cy={y(hi[i])} r="5" fill={s.color} stroke="#0b0c0e" strokeWidth="2" />)}</g>}
      </svg>
      {i !== null && <div className="glass pointer-events-none absolute top-0 z-10 w-[172px] rounded-xl px-3.5 py-2.5 text-[13.500px]" style={{ left: Math.max(0, Math.min(W - 172, x(i) + (x(i) > W / 2 ? -186 : 14))) }} id={id}><p className="mb-1 text-soft">{day(data[i].at)}{i === n - 1 ? ', so far' : ''}</p>{[...layers].reverse().map(({ s }) => <p key={s.id} className="flex items-center gap-2"><i className="size-2 rounded-full" style={{ background: s.color }} />{s.name}<b className="tab ml-auto">{n0(data[i][s.id] ?? 0)}</b></p>)}</div>}
    </div>
  );
}
/** Bars with the name in front and one number at the end. */
export function HBars({ rows, f = n0, color = 'var(--a)' }: { rows: { id: string; name: React.ReactNode; v: number; color?: string; tip?: string; onClick?: () => void }[]; f?: (n: number) => string; color?: string }) {
  const m = Math.max(1, ...rows.map(r => r.v));
  return <div className="space-y-1">{rows.map(r => { const T = r.onClick ? 'button' : 'div'; return <T key={r.id} {...(r.onClick ? { type: 'button' as const, onClick: r.onClick } : {})} title={r.tip} className="group grid w-full grid-cols-[minmax(0,158px)_1fr_auto] items-center gap-3 rounded-lg py-1.5 text-left text-[14.500px] hover:bg-white/[.04]"><span className="flex min-w-0 items-center gap-2 truncate">{r.name}</span><span className="h-[10px]"><i className="block h-full rounded-r-[4px]" style={{ width: `${Math.max(0.600, (r.v / m) * 100)}%`, background: r.color ?? color }} /></span><b className="tab min-w-12 text-right font-semibold">{f(r.v)}</b></T>; })}</div>;
}
/** Money in, money out, what stays: every bar starts where the one before it ended. */
export function Fall({ rows, f = eur0 }: { rows: { id: string; name: React.ReactNode; v: number; kind: 'in' | 'out' | 'left'; tip?: string }[]; f?: (n: number) => string }) {
  let run = 0; const xs = rows.map(r => { const a = r.kind === 'left' ? 0 : run; if (r.kind === 'in') run += r.v; if (r.kind === 'out') run -= r.v; const b = r.kind === 'left' ? r.v : run; return { ...r, a: Math.min(a, b), b: Math.max(a, b) }; }), lo = Math.min(0, ...xs.map(x => x.a)), hi = Math.max(1e-6, ...xs.map(x => x.b)), at = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return <div className="relative">{xs.map(r => <div key={r.id} title={r.tip} className={`grid grid-cols-[minmax(0,124px)_1fr_76px] items-center gap-3 rounded-lg hover:bg-white/[.04] md:grid-cols-[minmax(0,150px)_1fr_84px] ${r.kind === 'left' ? 'mt-2 border-t border-edge pt-3 text-[17px] font-semibold' : 'py-[7px] text-[14.500px] text-soft'}`}><span className="truncate">{r.name}</span><span className={`relative ${r.kind === 'left' ? 'h-[18px]' : 'h-[11px]'}`}>{lo < 0 && <i className="absolute inset-y-[-9px] w-px bg-white/25" style={{ left: `${at(0)}%` }} />}<i className="absolute inset-y-0 rounded-[3px]" style={{ left: `${at(r.a)}%`, width: `max(2px, ${at(r.b) - at(r.a)}%)`, background: r.kind === 'in' ? '#3d8fe0' : r.kind === 'out' ? '#7d8694' : r.v < 0 ? '#ff8a8a' : 'var(--a)' }} /></span><b className={`tab text-right font-semibold ${r.kind === 'left' ? (r.v < 0 ? 'text-[#ffb3b3]' : 'text-a') : 'text-text'}`}>{r.kind === 'out' && r.v > 0 ? `-${f(r.v)}` : f(r.v).replace('€-', '-€')}</b></div>)}</div>;
}
/** How sure we are: the bar is the range, the dot is the video, the dashed mark is the country's average. */
export function Range({ low, high, rate, avg, max, color = 'var(--a)' }: { low: number; high: number; rate: number; avg: number; max: number; color?: string }) {
  const x = (v: number) => `${Math.min(100, (v / max) * 100)}%`;
  return <div className="relative h-5" role="img" aria-label={`${pct1(rate)} tickets per 100 clicks, between ${pct1(low)} and ${pct1(high)}. Average ${pct1(avg)}.`}><i className="absolute inset-x-0 top-1/2 h-px bg-white/10" /><i className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full opacity-40" style={{ left: x(low), right: `calc(100% - ${x(high)})`, background: color }} /><i className="absolute top-0 h-5 border-l-[1.500px] border-dashed border-[#d4d7dc]" style={{ left: x(avg) }} /><i className="absolute top-1/2 size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_0_2px_#0b0c0e]" style={{ left: x(rate), background: color }} /></div>;
}
export function Curve({ v, done, color = 'var(--a)', h = 44 }: { v: number[]; done: number; color?: string; h?: number }) { const m = Math.max(1, ...v), n = v.length, cut = Math.max(1, Math.ceil(done * n)), pt = (k: number) => `${((k / (n - 1)) * 200).toFixed(1)} ${(h - 2 - (v[k] / m) * (h - 6)).toFixed(1)}`; return <svg viewBox={`0 0 200 ${h}`} preserveAspectRatio="none" className="block w-full" style={{ height: h }} aria-hidden><path d={`M${v.map((_, k) => pt(k)).join('L')}`} fill="none" stroke="#2b2e35" strokeWidth="1.500" vectorEffect="non-scaling-stroke" /><path d={`M${v.slice(0, cut).map((_, k) => pt(k)).join('L')}`} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" /></svg>; }
export const views = (n: number) => short(n);
