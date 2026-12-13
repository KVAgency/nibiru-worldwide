// Everything the team works with: outreach list, winning videos, ads in 17 languages, payouts, emails.
import { CITIES, COUNTRIES, inEurope, langOf } from './geo.ts';
import { FORMATS, NICHES, STAR, eventById } from './brand.ts';
import { mediaFor, type Media } from './media.ts';
import { hash, normal, pick, rng } from './rand.ts';
import { T0, type Creator } from './seed.ts';
import { convOf } from './market.ts';
import type { State } from './store.ts';
import { recEarn } from './recs.ts';
import { GAPS, LEAD_FROM, makeLead, type Lead } from './outreach.ts';
import { GRADE_NAME, STAGES, STAGE_NAME, type Grade, type Stage } from './names.ts';
import { checks, type Seen } from './filter.ts';

/* ---------- outreach ---------- */
export { STAGES, STAGE_NAME, GRADE_NAME, type Stage, type Grade };
export { GAPS, type Lead };
/** Invented people, so the list looks like a working week. */
export function seedLeads(creators: Creator[]): Lead[] {
  const r = rng(4711), out: Lead[] = [], per = CITIES.map(() => 0), DAY = 864e5; for (const c of creators) per[c.city]++;
  const first = 'mila timo nora ben zara ivo lea kos mina rafa juno adi vera olek sami noor tess ilya dani rox alma finn yara luka'.split(' '), last = 'goes.out;outside;films;on.tour;daily;by.the.sea;nights;travels;vibes;moves;tape;after8;roams;loud;archive'.split(';'), used = new Set<string>();
  const cities = CITIES.filter(c => inEurope(c.cc));
  for (let i = 0; i < 168; i++) {
    const c = pick(r, cities); let h = ''; do h = `${pick(r, first)}.${pick(r, last)}`; while (used.has(h) && used.size < 330); used.add(h);
    const followers = Math.round(Math.exp(9.9 + normal(r) * 1.0) / 100) * 100 + 900, l = makeLead({ handle: h, name: h.split('.')[0][0].toUpperCase() + h.split('.')[0].slice(1), platform: r() < 0.6 ? 'TikTok' : r() < 0.7 ? 'Instagram' : 'YouTube', cc: c.cc, city: c.i, followers, median: Math.round(followers * (0.06 + r() * 0.4)), niche: pick(r, NICHES), from: pick(r, LEAD_FROM) }, T0 - Math.floor(r() * 20) * DAY, true);
    const k = r(); l.stage = k < 0.42 ? 'found' : k < 0.72 ? 'contacted' : k < 0.82 ? 'replied' : k < 0.9 ? 'joined' : k < 0.94 ? 'posted' : k < 0.97 ? 'selling' : 'no';
    if (l.stage !== 'found') { const n = l.stage === 'contacted' ? 1 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2), lastAt = T0 + 10 * 36e5 - Math.floor(r() * 5.4) * DAY; let at = lastAt; for (let j = n - 1; j >= 0; j--) { l.touches.unshift({ at, how: pick(r, ['Direct message', 'Direct message', 'Email', 'Comment']) }); at -= (GAPS[j - 1] ?? 3) * DAY; } if (l.stage === 'contacted') l.due = lastAt + GAPS[Math.min(n - 1, 2)] * DAY; if (l.stage === 'replied') l.due = lastAt + DAY * 0.5; }
    out.push(l);
  }
  return out;
}
/** What the team sees: a lead who joined moves by itself, from the same numbers as the creator. */
export function leadNow(s: State, l: Lead): Lead { const c = l.code ? s.creators.get(l.code) : undefined; return c ? { ...l, stage: c.sold ? 'selling' : c.posts ? 'posted' : 'joined', due: undefined } : l; }

/* ---------- winning videos ---------- */
export type Video = { id: string; code: string; name: string; cc: string; city: string; format: string; hook: string; platform: string; ev: string; views: number; clicks: number; tickets: number; eur: number; at: number; media: Media; demo: boolean; rate: number; low: number; high: number; avg: number; grade: Grade; times: number; gain: number };
/** Wilson interval: how sure we are about "buyers per click". A video with 3 clicks cannot win by luck. */
export function wilson(k: number, n: number, z = 1.2816): [number, number] { if (!n) return [0, 1]; const p = k / n, d = 1 + (z * z) / n, m = p + (z * z) / (2 * n), e = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [(m - e) / d, (m + e) / d]; }
const TITLES: Record<string, string[]> = {
  'Getting there': ['From my bed to the beach in one day', 'I crossed Europe for one festival', 'Train, bus, sand: the whole trip'], 'What it costs': ['Five days by the sea, every cost', 'What I paid, on one screen', 'Cheaper than one weekend at home?'], 'Crowd POV': ['POV: the first bass hits', 'Hands up, all the way to the sea', '8 pm, feet in the sand'],
  'Day at the beach': ['Swim, nap, repeat, then the headliner', 'Morning swim next to the stage', 'A day here in 30 seconds'], 'Myth or true': ['Is it safe? I went to check', 'People told me not to go', 'Three things they get wrong'], 'With friends': ['Send this to the friend who cancels', 'Four friends, one tent', 'We said maybe, then this happened'],
};
// The star's videos are the ones we open on stage, so they always have moving pictures.
const OWN: Record<string, Media> = { 'selly-trip': { v: 'prom', p: 'promenade' }, 'selly-friends': { v: 'ride', p: 'swing' }, 'selly-pov': { v: 'hands', p: 'crowd' } };
let memo: { at: number; key: string; list: Video[] } = { at: 0, key: '', list: [] };
export function videos(s: State): Video[] {
  const key = `${s.real.length}:${s.sales.length}:${s.creators.size}`; if (memo.key === key && Date.now() - memo.at < 4000) return memo.list;
  const raw: Omit<Video, 'rate' | 'low' | 'high' | 'avg' | 'grade' | 'times' | 'gain'>[] = [];
  for (const c of s.creators.values()) {
    if (!c.demo || !c.posts || c.code === STAR) continue;
    const r = rng(hash('v' + c.code)), n = Math.min(3, c.posts), w = Array.from({ length: n }, (_, i) => [0.62, 0.26, 0.12][i] * (0.7 + r() * 0.6)), sum = w.reduce((a, b) => a + b, 0); let clicks = c.clicks, sold = c.sold;
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, k = last ? clicks : Math.min(clicks, Math.round((c.clicks * w[i]) / sum)), t = last ? Math.min(sold, k) : Math.min(sold, k, Math.round(c.sold * Math.pow(w[i] / sum, 1.35 - r() * 0.5))); clicks -= k; sold -= t;
      const format = i === 0 ? c.format : pick(r, FORMATS), id = `${c.code}-${i + 1}`;
      if (s.judged.get(id)?.ok !== false) raw.push({ id, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, format, hook: pick(r, TITLES[format]), platform: i === 0 ? c.platform : pick(r, ['TikTok', 'Instagram', 'YouTube']), ev: c.ev, views: Math.round((c.views * w[i]) / sum), clicks: k, tickets: t, eur: t * eventById(c.ev).eur, at: c.joined + Math.floor(r() * Math.max(1, T0 - c.joined)), media: mediaFor(format, hash(id)), demo: true });
    }
  }
  for (const l of s.links.values()) { const c = s.creators.get(l.code); if (c && !l.to.startsWith('song:') && l.platform !== 'Bio' && l.platform !== 'Ad' && (s.posts.some(p => p.link === l.slug) || !s.refused.some(p => p.link === l.slug))) raw.push({ id: 'k-' + l.slug, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, format: l.format, hook: l.title, platform: l.platform, ev: l.to, views: s.posts.reduce((n, p) => n + (p.link === l.slug ? p.views : 0), 0), clicks: l.clicks, tickets: l.tickets, eur: l.eur, at: l.at, media: OWN[l.slug] ?? mediaFor(l.format, hash(l.slug)), demo: !!l.demo }); }
  const all = { c: 0, t: 0 }, by: Record<string, { c: number; t: number }> = {}; for (const v of raw) { const b = (by[v.cc] ??= { c: 0, t: 0 }); b.c += v.clicks; b.t += v.tickets; all.c += v.clicks; all.t += v.tickets; }
  const world = all.t / Math.max(1, all.c), list = raw.map(v => {
    const b = by[v.cc], avg = b.c > 400 ? b.t / b.c : world, rate = v.clicks ? v.tickets / v.clicks : 0, [low, high] = wilson(v.tickets, v.clicks);
    const grade: Grade = v.clicks < 40 ? 'new' : low > avg * 1.02 && v.tickets >= 4 ? 'winner' : high < avg ? 'weak' : rate > avg * 1.1 && v.tickets >= 2 ? 'rising' : 'steady';
    return { ...v, rate, low, high, avg, grade, times: avg ? rate / avg : 0, gain: v.tickets - avg * v.clicks };            // gain: tickets more than an average video would sell with the same clicks
  }).sort((a, b) => b.low - a.low);
  memo = { at: Date.now(), key, list }; return list;
}
/* ---------- the check of every video ---------- */
const SHOW = 9, TAG: Record<string, string> = { ro: '#publicitate', hu: '#reklám', bg: '#реклама', de: '#Werbung', it: '#pubblicità', fr: '#publicité', es: '#publicidad', pl: '#reklama' };
/** Every real post, and nine videos of the sample world, so the team sees what the check looks like. A sample goes into the event whole: after a no it is in no other list. */
export function toCheck(s: State): (Seen & { ev: string; state: 'wait' | 'ok' | 'no'; why?: string; checks: ReturnType<typeof checks> })[] {
  const state = (id: string) => { const j = s.judged.get(id); return j ? (j.ok ? 'ok' : 'no') : 'wait'; }, posts = [...s.posts, ...s.refused].filter(p => p.url && s.creators.has(p.code)).map(p => { const c = s.creators.get(p.code)!; return { id: p.id, code: p.code, name: c.name, cc: c.cc, ev: c.ev, platform: p.platform, title: p.title, url: p.url, thumb: p.thumb, views: p.views, at: p.at, demo: c.demo, state: state(p.id), why: p.off, checks: checks({ title: p.title, link: !!p.link, read: p.title !== `${p.platform} post` }) } as const; });
  const done = [...s.judged].filter(([, j]) => j.v), flaw = (id: string) => hash('check' + id) % 5, full = (v: Seen) => ({ ...v, ev: s.creators.get(v.code)?.ev ?? 'bp27', state: state(v.id), why: s.judged.get(v.id)?.why, checks: checks({ title: v.title, link: flaw(v.id) !== 1, read: true }) } as const);
  const pics = new Set(done.map(([, j]) => JSON.stringify(j.v!.media)));
  const next = videos(s).filter(v => v.demo && !v.id.startsWith('k-') && !s.judged.has(v.id)).sort((a, b) => b.at - a.at).filter(v => { const k = JSON.stringify(v.media), first = !pics.has(k); pics.add(k); return first; }).slice(0, Math.max(0, SHOW - done.length)).map(v => full({ id: v.id, code: v.code, name: v.name, cc: v.cc, platform: v.platform, title: flaw(v.id) ? `${v.hook} ${TAG[langOf(v.cc)] ?? '#ad'}` : v.hook, media: v.media, views: v.views, at: v.at, demo: true }));
  return [...posts, ...next, ...done.map(([, j]) => full(j.v!))].sort((a, b) => b.at - a.at);
}
const REASON: Record<string, string> = { 'Getting there': 'Answers the first question abroad: how do I get there?', 'What it costs': 'Shows the full price before anybody asks.', 'Crowd POV': 'Puts you in the crowd in the first second.', 'Day at the beach': 'Sells the holiday, not only the music.', 'Myth or true': 'Removes the doubt foreign buyers have.', 'With friends': 'People send it to the friends they want to bring.' };
export function whyWon(v: Video) {
  const next = Object.keys(COUNTRIES).filter(cc => cc !== v.cc && inEurope(cc)).map(cc => ({ cc, r: convOf(cc, v.format) })).sort((a, b) => b.r - a.r).slice(0, 4).map(x => x.cc);
  return { sell: `Sells ${v.times.toFixed(1)} times better than the average video in ${COUNTRIES[v.cc].name}.`, hook: REASON[v.format] ?? REASON['Crowd POV'], next };
}

/* ---------- money ---------- */
export type Due = { code: string; name: string; cc: string; tickets: number; earned: number; paid: number; due: number; status: 'open' | 'approved' };
export function dues(s: State, real: boolean): Due[] {
  return [...s.creators.values()].filter(c => c.earned > 0 && (!real || !c.demo)).map(c => { const p = s.payouts.get(c.code), earned = Math.round((c.earned + recEarn(s, c.code, Date.now())) * 100) / 100, paid = (c.demo ? demoPaid(c) : 0) + (p?.paid ?? 0), due = Math.max(0, Math.round((earned - paid) * 100) / 100); return { code: c.code, name: c.name, cc: c.cc, tickets: c.sold, earned, paid, due, status: (p?.ok ? 'approved' : 'open') as Due['status'] }; }).filter(d => d.due > 0.009).sort((a, b) => b.due - a.due);
}
/** In the sample world, everything sold before December is already paid. */
const demoPaid = (c: Creator) => { const days = Math.max(0, (Date.UTC(2026, 11, 1) - c.joined) / 864e5), all = Math.max(1, (T0 - c.joined) / 864e5); return Math.round(((c.earned * Math.min(1, days / all)) / 1.6) * 100) / 100; };

