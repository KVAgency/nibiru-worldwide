import { EVENTS, type Ev } from './brand.ts';

export type Profile = { niche: string; followers: number; median: number; cc: string; perWeek: number };
export type Part = { label: string; got: number; max: number; why: string };
const NEAR = new Set(['RO', 'MD', 'BG', 'HU', 'RS', 'GB', 'DE', 'IT', 'PL', 'FR', 'ES', 'AT', 'GR', 'TR', 'IE']);
const FAR = new Set(['US', 'CA', 'BR', 'AE', 'KR', 'JP', 'AU']);
const fmt = (n: number) => n.toLocaleString('en-GB');

/** Score at sign-up, 0 to 100. Every point has a reason the creator and the team can read. */
export function fitScore(p: Profile): { total: number; parts: Part[]; best: Ev } {
  const match = EVENTS.find(e => e.niche === p.niche);
  const best = match ?? EVENTS[0];
  const soft = ({ travel: 30, lifestyle: 27, dance: 26, comedy: 22 } as Record<string, number>)[p.niche] ?? 20;
  const m = p.median, ratio = p.followers ? m / p.followers : 0;
  const parts: Part[] = [
    { label: 'Fits our events', max: 35, got: match ? 35 : soft, why: match ? `${p.niche} matches ${best.name}` : `${p.niche} works for the festival in general` },
    { label: 'Typical views', max: 25, got: m < 200 ? 4 : m < 1000 ? 10 : m < 5000 ? 17 : m <= 5e5 ? 25 : 20, why: `${fmt(m)} views on a normal post` },
    { label: 'Country', max: 20, got: NEAR.has(p.cc) ? 20 : FAR.has(p.cc) ? 8 : 14, why: NEAR.has(p.cc) ? 'Fans there can travel here easily' : 'Longer trip for fans' },
    { label: 'Posts often', max: 10, got: p.perWeek >= 4 ? 10 : p.perWeek >= 2 ? 7 : p.perWeek >= 1 ? 4 : 0, why: `${p.perWeek} posts a week` },
    { label: 'People really watch', max: 10, got: ratio >= 0.1 ? 10 : ratio >= 0.03 ? 7 : 3, why: `${Math.round(ratio * 100)}% of followers see a post` },
  ];
  return { total: parts.reduce((a, b) => a + b.got, 0), parts, best };
}

/** After the first clicks, half of the score comes from results: buyers per 100 clicks and finished missions. */
export function liveScore(fit: number, s: { clicks: number; tickets: number; missions: number }) {
  if (s.clicks < 20) return fit;
  const conv = Math.min(1, s.tickets / s.clicks / 0.04), done = Math.min(1, s.missions / 4);
  return Math.round(fit * 0.5 + (conv * 0.75 + done * 0.25) * 50);
}
/** Clear yes goes through. Anything odd goes to a person, never to an automatic no. */
export function review(p: Profile, total: number): 'approved' | 'check' {
  if (p.followers > 5000 && p.median / p.followers < 0.004) return 'check';
  return total >= 40 ? 'approved' : 'check';
}
