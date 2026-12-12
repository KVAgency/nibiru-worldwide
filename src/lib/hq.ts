// Everything the team works with: outreach list, winning videos, ads in 17 languages, payouts, emails.
import { CITIES, COUNTRIES, inEurope } from './geo.ts';
import { FORMATS, NICHES, eventById } from './brand.ts';
import { mediaFor, type Media } from './media.ts';
import { hash, normal, pick, rng } from './rand.ts';
import { CLIPS, SONGS, songOpen } from './content.ts';
import { T0, type Creator } from './seed.ts';
import { convOf } from './market.ts';
import type { State } from './store.ts';
import { adNow } from './adrun.ts';
import { GAPS, LEAD_FROM, makeLead, type Lead } from './outreach.ts';
import { GRADE_NAME, STAGES, STAGE_NAME, type Grade, type Stage } from './names.ts';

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
// Lena's videos are the ones we open on stage, so they always have moving pictures.
const OWN: Record<string, Media> = { 'lena-trip': { v: 'prom', p: 'promenade' }, 'lena-friends': { v: 'ride', p: 'swing' }, 'lena-pov': { v: 'hands', p: 'crowd' } };
let memo: { at: number; key: string; list: Video[] } = { at: 0, key: '', list: [] };
export function videos(s: State): Video[] {
  const key = `${s.real.length}:${s.sales.length}:${s.creators.size}`; if (memo.key === key && Date.now() - memo.at < 4000) return memo.list;
  const raw: Omit<Video, 'rate' | 'low' | 'high' | 'avg' | 'grade' | 'times' | 'gain'>[] = [];
  for (const c of s.creators.values()) {
    if (!c.demo || !c.posts || c.code === 'LENA-7K') continue;
    const r = rng(hash('v' + c.code)), n = Math.min(3, c.posts), w = Array.from({ length: n }, (_, i) => [0.62, 0.26, 0.12][i] * (0.7 + r() * 0.6)), sum = w.reduce((a, b) => a + b, 0); let clicks = c.clicks, sold = c.sold;
    for (let i = 0; i < n; i++) {
      const last = i === n - 1, k = last ? clicks : Math.min(clicks, Math.round((c.clicks * w[i]) / sum)), t = last ? Math.min(sold, k) : Math.min(sold, k, Math.round(c.sold * Math.pow(w[i] / sum, 1.35 - r() * 0.5))); clicks -= k; sold -= t;
      const format = i === 0 ? c.format : pick(r, FORMATS), id = `${c.code}-${i + 1}`;
      raw.push({ id, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, format, hook: pick(r, TITLES[format]), platform: i === 0 ? c.platform : pick(r, ['TikTok', 'Instagram', 'YouTube']), ev: c.ev, views: Math.round((c.views * w[i]) / sum), clicks: k, tickets: t, eur: t * eventById(c.ev).eur, at: c.joined + Math.floor(r() * Math.max(1, T0 - c.joined)), media: mediaFor(format, hash(id)), demo: true });
    }
  }
  for (const l of s.links.values()) { const c = s.creators.get(l.code); if (c && !l.to.startsWith('song:') && l.platform !== 'Bio' && l.platform !== 'Ad') raw.push({ id: 'k-' + l.slug, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, format: l.format, hook: l.title, platform: l.platform, ev: l.to, views: 0, clicks: l.clicks, tickets: l.tickets, eur: l.eur, at: l.at, media: OWN[l.slug] ?? mediaFor(l.format, hash(l.slug)), demo: !!l.demo }); }
  const all = { c: 0, t: 0 }, by: Record<string, { c: number; t: number }> = {}; for (const v of raw) { const b = (by[v.cc] ??= { c: 0, t: 0 }); b.c += v.clicks; b.t += v.tickets; all.c += v.clicks; all.t += v.tickets; }
  const world = all.t / Math.max(1, all.c), list = raw.map(v => {
    const b = by[v.cc], avg = b.c > 400 ? b.t / b.c : world, rate = v.clicks ? v.tickets / v.clicks : 0, [low, high] = wilson(v.tickets, v.clicks);
    const grade: Grade = v.clicks < 40 ? 'new' : low > avg * 1.02 && v.tickets >= 4 ? 'winner' : high < avg ? 'weak' : rate > avg * 1.1 && v.tickets >= 2 ? 'rising' : 'steady';
    return { ...v, rate, low, high, avg, grade, times: avg ? rate / avg : 0, gain: v.tickets - avg * v.clicks };            // gain: tickets more than an average video would sell with the same clicks
  }).sort((a, b) => b.low - a.low);
  memo = { at: Date.now(), key, list }; return list;
}
const REASON: Record<string, string> = { 'Getting there': 'Answers the first question abroad: how do I get there?', 'What it costs': 'Shows the full price before anybody asks.', 'Crowd POV': 'Puts you in the crowd in the first second.', 'Day at the beach': 'Sells the holiday, not only the music.', 'Myth or true': 'Removes the doubt foreign buyers have.', 'With friends': 'People send it to the friends they want to bring.' };
export function whyWon(v: Video) {
  const next = Object.keys(COUNTRIES).filter(cc => cc !== v.cc && inEurope(cc)).map(cc => ({ cc, r: convOf(cc, v.format) })).sort((a, b) => b.r - a.r).slice(0, 4).map(x => x.cc);
  return { sell: `Sells ${v.times.toFixed(1)} times better than the average video in ${COUNTRIES[v.cc].name}.`, hook: REASON[v.format] ?? REASON['Crowd POV'], next };
}

/** Ad rights. Invented creators answer by themselves after a few seconds; Lena and real people answer in their app. */
export function rightOf(s: State, v: { id: string; code: string; demo: boolean }, now: number) { const r = s.rights.get(v.id); return !r ? null : r.status === 'asked' && v.demo && v.code !== 'LENA-7K' && r.at >= T0 && now - r.at > 6000 ? { ...r, status: 'yes' as const } : r; }

/* ---------- money ---------- */
/** The fee and the share of every ad that used this creator's video. */
export const adEarn = (s: State, code: string, now = Date.now()) => Math.round(s.ads.filter(a => a.code === code).reduce((sum, a) => sum + adNow(a, now).creator, 0) * 100) / 100;
export type Due = { code: string; name: string; cc: string; tickets: number; earned: number; paid: number; due: number; status: 'open' | 'approved' };
export function dues(s: State, real: boolean): Due[] {
  return [...s.creators.values()].filter(c => c.earned > 0 && (!real || !c.demo)).map(c => { const p = s.payouts.get(c.code), earned = Math.round((c.earned + adEarn(s, c.code)) * 100) / 100, paid = (c.demo ? demoPaid(c) : 0) + (p?.paid ?? 0), due = Math.max(0, Math.round((earned - paid) * 100) / 100); return { code: c.code, name: c.name, cc: c.cc, tickets: c.sold, earned, paid, due, status: (p?.ok ? 'approved' : 'open') as Due['status'] }; }).filter(d => d.due > 0.009).sort((a, b) => b.due - a.due);
}
/** In the sample world, everything sold before December is already paid. */
const demoPaid = (c: Creator) => { const days = Math.max(0, (Date.UTC(2026, 11, 1) - c.joined) / 864e5), all = Math.max(1, (T0 - c.joined) / 864e5); return Math.round(((c.earned * Math.min(1, days / all)) / 1.6) * 100) / 100; };

/* ---------- songs and clips ---------- */
/** The team opens a song country by country. Their choice wins over the starting tier. */
export const songsNow = (s: State) => SONGS.map(x => ({ ...x, tier: ((s.conf.tier ?? {})[x.id] ?? x.tier) as 1 | 2 | 3 }));
export function songStats(s: State, real: boolean) {
  const by = songsNow(s).map(x => ({ ...x, videos: 0, views: 0, opens: 0, cc: {} as Record<string, number> }));
  if (!real) for (const c of s.creators.values()) { if (!c.demo || !c.posts) continue; const h = hash('song' + c.code); if (h % 10 > 2) continue; const open = SONGS.map((x, i) => (songOpen(x, c.cc) ? by[i] : null)).filter(x => !!x); if (!open.length) continue; const x = open[(h >>> 8) % open.length]; x.videos++; x.views += c.median; x.opens += Math.round(c.median * (0.008 + ((h >>> 16) % 9) / 1000)); x.cc[c.cc] = (x.cc[c.cc] ?? 0) + c.median; }
  for (const l of s.links.values()) { const x = l.to.startsWith('song:') ? by.find(y => y.id === l.to.slice(5)) : undefined, c = s.creators.get(l.code); if (x && c) { x.videos++; x.opens += l.clicks; x.cc[c.cc] ??= 0; } }
  return by.map(x => ({ ...x, cc: Object.entries(x.cc).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([cc, v]) => ({ cc, v })) }));
}
export function clipStats(s: State, real: boolean) {
  return CLIPS.map(k => { const h = hash('clip' + k.id); let taken = s.licences.filter(l => l.clip === k.id).length, posted = s.posts.filter(p => p.clip === k.id).length, views = s.posts.filter(p => p.clip === k.id).reduce((a, p) => a + p.views, 0); if (!real) { const n = 38 + (h % 170); taken += n; posted += Math.round(n * 0.64); views += Math.round(n * 0.64 * (9000 + (h >>> 9) % 22000)); } return { id: k.id, taken, posted, views }; });
}
