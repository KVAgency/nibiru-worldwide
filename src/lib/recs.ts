// A video that sells becomes an idea for other creators. The AI picks who should film it, each one reads it in their own language,
// every version has its own link, and the creator who had the idea gets 1% of what the versions sell.
import { TONGUE_CC, TONGUES, lineIn, hookOf, type Tongue } from './lines.ts';
import { IDEA, STAR, eventById } from './brand.ts';
import { CITIES, COUNTRIES, langOf } from './geo.ts';
import { convOf } from './market.ts';
import type { Media } from './media.ts';
import { hash, rng } from './rand.ts';
import type { Creator } from './seed.ts';
import type { Link, State } from './store.ts';

export type Rec = { id: string; video: string; code: string; name: string; cc: string; ev: string; format: string; hook: string; media: Media; times: number; rate: number; sold: number; codes: string[]; secs: number; at: number };
type Seen = Pick<Rec, 'ev' | 'format' | 'hook' | 'media' | 'times' | 'rate' | 'cc' | 'code' | 'name'> & { id: string; tickets: number };

const NEAR: Record<string, Tongue> = { IE: 'en', MD: 'ro', AT: 'de', CH: 'de', LU: 'fr', BE: 'nl', ME: 'sr', BA: 'sr', CY: 'el', BR: 'pt' };
/** The language a creator films in: 17 of them, English everywhere else. */
export const spokenIn = (cc: string): Tongue => NEAR[cc] ?? TONGUES.find(l => TONGUE_CC[l] === cc) ?? langOf(cc);

export type Fit = { code: string; name: string; cc: string; city: string; lang: Tongue; line: string; score: number; why: string };
const MEAN = 0.029;                                                     // buyers per click of an average video in the sample world
/** Who should film it: the idea sells where they live, they film the same kind of thing, and they need an idea. Spread over many cities and countries. */
export function whoFits(s: State, v: Seen, n = 48): Fit[] {
  const src = s.creators.get(v.code), asked = new Set(s.recs.filter(r => r.video === v.id).flatMap(r => r.codes)), town = new Map<number, number>(), land = new Map<string, number>(), own = s.lines.get(v.id), h = hookOf(v.format), out: Fit[] = [];
  const all = [...s.creators.values()].filter(c => c.status === 'approved' && !c.left && c.code !== v.code && !asked.has(c.code)).map(c => {
    const sells = convOf(c.cc, v.format) / MEAN, stuck = c.posts > 0 && !c.sold, niche = !!src && src.niche === c.niche, size = src ? Math.sqrt(Math.min(c.median, src.median) / Math.max(1, c.median, src.median)) : 0.5;
    return { c, sells, stuck, niche, score: Math.round(Math.min(1, sells / 1.5) * 40 + (stuck ? 22 : c.posts ? 8 : 15) + (niche ? 18 : 0) + size * 20) };
  }).sort((a, b) => b.score - a.score || hash(v.id + a.c.code) - hash(v.id + b.c.code));
  for (const { c, sells, stuck, niche, score } of all) {
    if ((town.get(c.city) ?? 0) >= 2 || (land.get(c.cc) ?? 0) >= Math.max(3, Math.ceil(n / 10))) continue; town.set(c.city, (town.get(c.city) ?? 0) + 1); land.set(c.cc, (land.get(c.cc) ?? 0) + 1); const lang = spokenIn(c.cc);
    out.push({ code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, lang, line: lineIn(lang, h, own).hook, score, why: stuck ? 'Posted, has not sold yet' : sells >= 1.15 ? `Sells ${sells.toFixed(1)}× better in ${COUNTRIES[c.cc].name}` : niche ? `Films ${c.niche} too` : c.posts ? 'The same kind of audience' : 'Has not posted yet' });
    if (out.length >= n) break;
  }
  return out;
}
export const recOf = (id: string, v: Seen, codes: string[], secs: number): Omit<Rec, 'at'> => ({ id, video: v.id, code: v.code, name: v.name, cc: v.cc, ev: v.ev, format: v.format, hook: v.hook, media: v.media, times: v.times, rate: v.rate, sold: v.tickets, codes, secs });

export type Version = { code: string; name: string; cc: string; city: string; lang: Tongue; line: string; state: 'asked' | 'filming' | 'posted'; views: number; clicks: number; tickets: number; best: boolean; real: boolean };
export const madeFrom = (s: State, r: Pick<Rec, 'id'>, code: string): Link[] => [...s.links.values()].filter(l => l.from === r.id && l.code === code);
/** Where every version is now. Invented creators film by themselves; The star and real people count from their own link. */
export function recNow(s: State, r: Rec, now: number) {
  const p = Math.min(1, Math.max(0, (now - r.at) / (r.secs * 1000))), h = hookOf(r.format), own = s.lines.get(r.video), by = new Map<string, Link[]>(); for (const l of s.links.values()) if (l.from === r.id) by.set(l.code, [...(by.get(l.code) ?? []), l]);
  const demo = { tickets: 0, views: 0, clicks: 0, posts: 0 }, versions = r.codes.flatMap((code): Version[] => {
    const c: Creator | undefined = s.creators.get(code); if (!c) return []; const lang = spokenIn(c.cc), v: Version = { code, name: c.name, cc: c.cc, city: CITIES[c.city].name, lang, line: lineIn(lang, h, own).hook, state: 'asked', views: 0, clicks: 0, tickets: 0, best: false, real: !c.demo }, mine = by.get(code);
    if (mine) { v.state = 'posted'; for (const l of mine) { v.clicks += l.clicks; v.tickets += l.tickets; } v.views = s.posts.filter(x => x.code === code && mine.some(l => l.slug === x.link)).reduce((a, x) => a + x.views, 0); }
    else if (c.demo && code !== STAR) {
      const g = rng(hash(r.id + code)), does = g() < 0.44, t1 = 0.04 + g() * 0.46, t2 = t1 + 0.05 + g() * 0.13, big = 0.7 + g() * 2, tap = 0.7 + g() * 1.1, buy = 0.75 + g() * 0.75;      // assumption: 44 of 100 film it
      if (does && p >= t1) v.state = p < t2 ? 'filming' : 'posted';
      if (v.state === 'posted') { v.views = Math.round(c.median * big * (1 - Math.exp((-4.2 * (p - t2)) / Math.max(0.02, 1 - t2)))); v.clicks = Math.round(v.views * 0.0062 * tap); v.tickets = Math.floor(v.clicks * convOf(c.cc, r.format) * buy); demo.posts++; demo.views += v.views; demo.clicks += v.clicks; demo.tickets += v.tickets; }
    }
    v.best = v.tickets >= 4 && v.clicks > 0 && v.tickets / v.clicks > r.rate; return [v];
  });
  const on = versions.filter(v => v.state === 'posted'), sum = (k: 'views' | 'clicks' | 'tickets') => versions.reduce((a, v) => a + v[k], 0), eur = eventById(r.ev).eur, tickets = sum('tickets');
  return { p, done: p >= 1, asked: versions.length, filmed: on.length, views: sum('views'), clicks: sum('clicks'), tickets, eur: tickets * eur, idea: (tickets * eur * IDEA.pct) / 100, demo, demoIdea: (demo.tickets * eur * IDEA.pct) / 100, langs: new Set(versions.map(v => v.lang)).size, countries: new Set(versions.map(v => v.cc)).size, versions };
}
/** What invented versions have earned for the creator with the idea. Real versions are paid in the ledger, sale by sale. */
export const recEarn = (s: State, code: string, now: number) => s.recs.filter(r => r.code === code).reduce((a, r) => a + recNow(s, r, now).demoIdea, 0);
/** Why the AI picked this creator, as a key the app translates: it sells in their country, or the same people watch both. */
export const whyFor = (s: State, r: Rec, c: Creator): { k: 'sells' | 'same'; x: string; cc: string } => { const x = convOf(c.cc, r.format) / MEAN; return { k: x >= 1.1 ? 'sells' : 'same', x: x.toFixed(1), cc: c.cc }; };
/** Ideas waiting for this creator, newest first, until they film them. */
export const ideasFor = (s: State, code: string, now: number) => s.recs.filter(r => r.codes.includes(code) && now - r.at < 21 * 864e5 && !madeFrom(s, r, code).length).sort((a, b) => b.at - a.at);
/** Ideas for somebody nobody has picked yet, so the first screen is never empty: what sells best where they live, one of each kind. It becomes a real recommendation when they film it. */
export function starters(s: State, c: Creator, all: (Seen & { grade: string })[]): Rec[] {
  const did = new Set([...s.links.values()].filter(l => l.code === c.code && l.from).map(l => s.recs.find(r => r.id === l.from)?.hook)), best = new Map<string, { v: Seen; x: number }>();
  for (const v of all) { if (v.grade !== 'winner' || v.code === c.code || did.has(v.hook)) continue; const x = (convOf(c.cc, v.format) / MEAN) * Math.min(3, v.times) * (v.ev === c.ev ? 1.6 : 1); if (x > (best.get(v.format)?.x ?? 0)) best.set(v.format, { v, x }); }
  return [...best.values()].sort((a, b) => b.x - a.x).slice(0, 3).map(({ v }) => ({ ...recOf('w~' + v.id, v, [c.code], 60), at: c.joined }));
}
