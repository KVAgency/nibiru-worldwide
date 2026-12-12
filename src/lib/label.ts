// The song engine for Global Records. Every song is its own small business: what comes in, who gets paid, and when it may move on.
// It starts with 10 creators and €150. It climbs only when people use it for free, tap on it, and it brings its money back.
import { STAR } from './brand.ts';
import { ROSTER, realSong, type Real } from './roster.ts';
import { CITIES, COUNTRIES } from './geo.ts';
import { SCENE, photo, type Media } from './media.ts';
import { hash, rng } from './rand.ts';
import type { Row, State } from './store.ts';

export type Need = { videos?: number; taps?: number; free?: number; back?: number };
export type Step = { n: number; name: string; where: string; cc: string[] | null; budget: number; days: number; need: Need };
const NEAR = ['RO', 'MD', 'BG', 'HU', 'RS', 'SK'];
export const STEPS: Step[] = [
  { n: 1, name: 'Test', where: '10 creators in Romania and Moldova', cc: ['RO', 'MD'], budget: 150, days: 14, need: { videos: 10, taps: 8, free: 5 } },
  { n: 2, name: 'Home', where: 'Romania and Moldova', cc: ['RO', 'MD'], budget: 500, days: 30, need: { taps: 9, free: 40 } },
  { n: 3, name: 'Neighbours', where: 'Romania, Moldova, Bulgaria, Hungary, Serbia, Slovakia', cc: NEAR, budget: 2000, days: 45, need: { taps: 10, free: 120, back: 50 } },
  { n: 4, name: 'Europe', where: 'Every country in Europe', cc: null, budget: 8000, days: 60, need: { taps: 11, free: 1000, back: 100 } },
  { n: 5, name: 'Stage', where: 'A place at Beach, Please! or NIBIRU', cc: null, budget: 8000, days: 0, need: {} },
];
/** Draft rules. The label changes them in Settings, and its own contracts win. Percent, or euro. */
export const RULES = { test: 15, seats: 10, half: 50, cap: 1, min: 0.1, share: 10, dist: 15, ticket: 8, repost: 10, repostTickets: 2, show: 2500, showCut: 20, label: 50 };
export type Rules = typeof RULES;
/** Euro for 1,000 streams, by country. Estimates from public payout trackers, until the label's own statements are loaded. */
const RATE: Record<string, number> = { RO: 1.2, MD: 0.9, BG: 1.3, HU: 1.6, RS: 1, SK: 2.2, PL: 1.9, DE: 3.5, GB: 4.1, FR: 3, IT: 2.4, ES: 2.3, NL: 3.8, AT: 3.5, CH: 5.3, SE: 4.4, NO: 4.8, DK: 4.5, FI: 4, BE: 3.5, IE: 4, CZ: 2.1, GR: 1.9, HR: 1.7, SI: 2, PT: 2.1, TR: 0.7, US: 3.8 };
export const rateOf = (cc: string) => RATE[cc] ?? 1.8;

/** Where people play a song in full. The tap on one of these is the last thing our own links can count. */
export const SHOPS = { spotify: ['Spotify', ['open.spotify.com', 'spotify.link']], apple: ['Apple Music', ['music.apple.com']], youtube: ['YouTube Music', ['music.youtube.com', 'www.youtube.com', 'youtube.com', 'youtu.be']] } as const;
export type Shop = keyof typeof SHOPS;
export const SHOP_IDS = Object.keys(SHOPS) as Shop[];
export const shopOk = (k: Shop, url: string) => { try { const u = new URL(url); return u.protocol === 'https:' && (SHOPS[k][1] as readonly string[]).includes(u.hostname); } catch { return false; } };

export const ROLES = ['Label', 'Artist', 'Producer', 'Songwriter', 'Guest artist'] as const;
export type Part = { name: string; role: (typeof ROLES)[number]; pct: number; ok?: boolean };
export type Artist = { id: string; name: string; city: string; genre: string; at: number; demo: boolean; keyHash?: string; email?: string; handle?: string; followers: number; listeners?: number; lang?: string; left?: boolean; /** A real artist of the label: no private account, and only sample numbers. */ real?: boolean };
export type Track = { id: string; title: string; by: string; mood: string; step: number; at: number; stepAt: number; split: Part[]; demo: boolean; sound?: number; stopped?: number; why?: string; count?: number; sure?: string[]; shows?: number; ran?: [step: number, at: number][]; isrc?: string; spotify?: number; out?: Partial<Record<Shop, string>>; real?: Real };
export type Repost = { id: string; song: string; video: string; code: string; who: 'artist' | 'bigger' | 'festival'; by: string; status: 'asked' | 'done' | 'no'; at: number; url?: string; views: number };
export type Streams = { song: string; cc: string; day: string; n: number; eur?: number };

// New artists in the sample are invented and named like addresses, so nobody real is meant. The label's own artists are real, see roster.ts.
const A: [string, string, string, string, number][] = [...ROSTER.map((x): [string, string, string, string, number] => [x.artist, x.name, '', x.genre, 0]), ['etaj9', 'Etaj 9', 'Cluj-Napoca', 'Pop', 3100], ['strada33', 'Strada 33', 'Bucharest', 'Hip-hop', 2200], ['parter', 'Parter', 'Galați', 'Pop', 410], ['curte', 'Curtea din spate', 'Oradea', 'Indie', 530]];
/* id, title, artist, mood, step, days out, paid videos, free videos, views, taps per 1,000 views, streams per 1,000 views, buyers per 1,000 taps, reposts, shows */
type Raw = [string, string, string, string, number, number, number, number, number, number, number, number, number, number];
const T: Raw[] = [
  ...([['morenito', 4, 96, 148, 1912, 8120000, 13.4, 148, 6.1, 14], ['fulloption', 4, 61, 84, 812, 2940000, 11.9, 66, 5.6, 9], ['seara', 3, 30, 40, 137, 634000, 12.6, 46, 5.2, 5], ['sefa', 3, 44, 38, 96, 409000, 10.6, 38, 4.1, 3], ['picatura', 2, 26, 24, 47, 188000, 14.2, 38, 4.9, 3], ['lume', 2, 40, 26, 52, 214000, 11.8, 35, 4.4, 2], ['aitot', 2, 19, 20, 31, 142000, 10.9, 31, 4, 2], ['ascunsa', 1, 9, 8, 8, 41200, 13.1, 24, 4.4, 1], ['ploi', 1, 12, 9, 6, 38600, 10.4, 22, 3.9, 1], ['greseli', 1, 0, 3, 1, 4100, 11, 20, 3.5, 0]] as [string, number, number, number, number, number, number, number, number, number][]).map(([id, ...n]): Raw => { const x = realSong(id)!; return [id, x.title, x.artist, x.genre, ...n, 0]; }),
  ['tren', 'Ultimul tren', 'etaj9', 'Starts quiet, drops at second nine', 3, 38, 40, 137, 634000, 12.6, 46, 5.2, 5, 0],
  ['telefon', 'Telefonul tău', 'strada33', 'Hard beat, short verses', 1, 13, 10, 2, 35100, 4.1, 8, 1.4, 0, 0],
  ['vara', 'Vara trece încet', 'etaj9', 'Slow summer ballad', 1, 52, 10, 1, 28800, 3.6, 7, 1.2, 0, 0],
  ['km0', 'Kilometrul zero', 'parter', 'Piano, then a dance part', 0, 1, 0, 0, 0, 0, 0, 0, 0, 0],
  ['ploaie', 'Ploaie în iulie', 'curte', 'Guitar and one voice', 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
];
const raw = new Map(T.map(t => [t[0], t]));
const sheet = (artist: string, i: number, real = false): Part[] => real ? [{ name: 'Global Records', role: 'Label', pct: 50, ok: true }, { name: artist, role: 'Artist', pct: 40, ok: true }, { name: 'Producers', role: 'Producer', pct: 10, ok: true }] : [{ name: 'Global Records', role: 'Label', pct: 50, ok: true }, { name: artist, role: 'Artist', pct: i % 3 ? 40 : 35, ok: true }, { name: ['Subsol Studio', 'Mansarda', 'Camera Mică'][i % 3], role: 'Producer', pct: 10, ok: true }, ...(i % 3 ? [] : [{ name: 'Nota de la colț', role: 'Songwriter' as const, pct: 5, ok: true }])];
export function seedLabel(T0: number) {
  const artists = new Map<string, Artist>(A.map(([id, name, city, genre, followers], i) => [id, { id, name, city, genre, followers, listeners: Math.round(followers * (1.3 + (hash(id) % 170) / 100)), at: T0 - Math.max(3, 100 - i * 7) * 864e5, demo: true, ...(i < ROSTER.length ? { real: true } : {}) }])), tracks = new Map<string, Track>();
  T.forEach(([id, title, by, mood, step, days, , , , , , , , shows], i) => { const name = artists.get(by)!.name, real = realSong(id), split = sheet(name, i, !!real); if (id === 'ploaie') split[2].ok = false; tracks.set(id, { id, title, by, mood, step, at: T0 - days * 864e5, stepAt: T0 - Math.min(days, [0, 14, 18, 24, 30, 21][step]) * 864e5, split, demo: true, shows, ...(real ? { real, out: { spotify: real.spotify, apple: real.apple, youtube: real.youtube } } : {}), ...(id === 'vara' ? { stopped: T0 - 38 * 864e5, why: 'Few taps, one free video' } : {}) }); });
  return { artists, tracks, reposts: [] as Repost[], streams: [] as Streams[], sounds: new Map<string, string>(),
    /** Taps on the shops: song, creator, shop. */ listens: new Map<string, number>([['seara SELLY spotify', 561], ['seara SELLY apple', 128], ['seara SELLY youtube', 164]]) };
}

/* ---------- what happened with a song ---------- */
const MIX: Record<number, [string, number][]> = { 1: [['RO', 0.9], ['MD', 0.1]], 3: [['RO', 0.44], ['BG', 0.16], ['HU', 0.16], ['RS', 0.09], ['SK', 0.06], ['MD', 0.09]], 4: [['RO', 0.2], ['DE', 0.13], ['GB', 0.12], ['IT', 0.11], ['FR', 0.1], ['ES', 0.08], ['PL', 0.08], ['HU', 0.06], ['BG', 0.05], ['NL', 0.04], ['GR', 0.03]] };
export type Facts = { paid: number; free: number; views: number; paidViews: number; taps: number; streams: { cc: string; views: number; n: number; eur: number }[]; tickets: number; sales: number; commission: number; reposts: number; shows: number; days: number };
/** Invented creators pick up a song minutes after the label opens a step, so a climb can be watched live. Totals after each step: paid videos, free videos, views. */
const GOAL = [[0, 0, 0], [10, 8, 45e3], [24, 47, 19e4], [40, 140, 64e4], [84, 1100, 294e4], [148, 1912, 81e5]], SECS = [0, 75, 90, 110, 130, 150];
type Leg = { step: number; paid: number; free: number; views: number; plan: number; base: boolean };
const likes = (t: Track) => { const r = t.demo ? raw.get(t.id) : undefined, g = rng(hash(t.id + 'like')); return r?.[9] ? { taps: r[9], stick: r[10], buy: r[11] } : { taps: 12 + g() * 2.5, stick: 40 + g() * 10, buy: 5 + g() * 0.8 }; };
function legsOf(t: Track, now: number): Leg[] {
  const r = t.demo ? raw.get(t.id) : undefined, end = Math.min(now, t.stopped ?? now), runs = t.ran ?? [], out: Leg[] = [], sum = [0, 0, 0];
  if (r?.[6]) { const grow = t.stopped && !runs.length ? 1 : 1 + Math.max(0, (now - t.at) / 864e5 - r[5]) * (0.02 + r[4] * 0.004), x = [r[6], Math.round(r[7] * grow), Math.round(r[8] * grow)]; x.forEach((v, k) => (sum[k] = v)); out.push({ step: r[4], paid: x[0], free: x[1], views: x[2], plan: r[6], base: true }); }
  runs.forEach(([step, at], i) => {
    const p = Math.min(1, Math.max(0, (Math.min(end, runs[i + 1]?.[1] ?? end) - at) / (SECS[step] * 1000))), v = Math.max(0, (p - 0.06) / 0.94), by = [Math.min(1, p / 0.55), Math.min(1, Math.max(0, (p - 0.35) / 0.55)), (1 - Math.exp(-3 * v)) / (1 - Math.exp(-3))], all = GOAL[step].map((g, k) => Math.max(0, g - sum[k])), got = all.map((x, k) => Math.floor(x * by[k]));
    if (all[2]) out.push({ step, paid: got[0], free: got[1], views: got[2], plan: Math.max(1, all[0] + all[1]), base: false }); got.forEach((x, k) => (sum[k] += x));
  });
  return out;
}
export function factsOf(s: State, t: Track, now: number, real = false): Facts {
  const f: Facts = { paid: 0, free: 0, views: 0, paidViews: 0, taps: 0, streams: [], tickets: 0, sales: 0, commission: 0, reposts: s.reposts.filter(r => r.song === t.id && r.status === 'done').length, shows: t.shows ?? 0, days: Math.max(0, (now - t.at) / 864e5) }, by = new Map<string, { views: number; n: number; eur: number }>(), at = (cc: string) => by.get(cc) ?? (by.set(cc, { views: 0, n: 0, eur: 0 }), by.get(cc)!);
  const legs = real ? [] : legsOf(t, now), { taps, stick, buy } = likes(t);
  if (legs.length) {
    for (const l of legs) { const g = rng(hash(t.id + 'mix')), mix = MIX[l.step < 3 ? 1 : l.step === 3 ? 3 : 4].map(([cc, w]) => [cc, w * (0.7 + g() * 0.6)] as const), sum = mix.reduce((a, [, w]) => a + w, 0) || 1; f.paid += l.paid; f.free += l.free; f.views += l.views; for (const [cc, w] of mix) { const v = (l.views * w) / sum, n = Math.round(((v * stick) / 1000) * (0.75 + g() * 0.5)), y = at(cc); y.views += Math.round(v); y.n += n; y.eur += (n / 1000) * rateOf(cc); } }
    f.paidViews = Math.round(f.views * Math.min(0.9, (f.paid / Math.max(1, f.paid + f.free)) * 2.6)); f.taps = Math.round((f.views * taps) / 1000); f.tickets = Math.round((f.taps * buy) / 1000); f.sales = f.tickets * 118; f.commission = f.sales * 0.07; if (t.demo) f.reposts += raw.get(t.id)?.[12] ?? 0;
  }
  for (const l of s.links.values()) if (l.to === 'song:' + t.id) { const c = s.creators.get(l.code); f.paid++; f.taps += l.clicks; if (c) at(c.cc); }
  for (const p of s.posts) if (p.song === t.id) { const c = s.creators.get(p.code); f.views += p.views; f.paidViews += p.views; if (c) at(c.cc).views += p.views; }
  for (const x of s.sales) if (x.song === t.id && !x.self && (!real || !x.demo)) { f.tickets += x.qty; f.sales += x.eur; f.commission += x.paid ?? 0; }
  for (const x of s.streams) if (x.song === t.id) { const y = at(x.cc); y.n += x.n; y.eur += x.eur ?? (x.n / 1000) * rateOf(x.cc); }
  if (t.count !== undefined) f.free = Math.max(0, t.count - f.paid);
  f.streams = [...by].map(([cc, x]) => ({ cc, ...x })).sort((a, b) => b.views - a.views || b.n - a.n); return f;
}
export const rulesNow = (s: Pick<State, 'conf'>): Rules => ({ ...RULES, ...(s.conf.song ?? {}) });

/** Every euro of a song. Streams are shared by the sheet; tickets and shows pay the label back for what it spent on creators. */
export type Money = { streams: number; tickets: number; shows: number; into: number; dist: number; share: number; net: number; parts: { name: string; role: string; pct: number; eur: number }[]; artist: number; label: number; videos: number; reposts: number; spent: number; left: number; back: number; worth: number; price: number };
export function moneyOf(f: Facts, t: Pick<Track, 'step' | 'split'>, r: Rules = RULES): Money {
  const streams = f.streams.reduce((a, x) => a + x.eur, 0), tickets = (f.sales * r.ticket) / 100, shows = (f.shows * r.show * r.showCut) / 100;
  // Worth of 1,000 views, with a cautious start: a new song counts as 100,000 ordinary views first.
  const worth = (streams + tickets + 60) / (f.views / 1000 + 100), price = Math.round(Math.min(r.cap, (worth * r.half) / 100) * 100) / 100;
  const tests = Math.min(r.seats, f.paid) * r.test, later = t.step > 1 ? (f.paidViews / 1000) * Math.max(0, 1 - r.seats / Math.max(r.seats, f.paid)) * price : 0;
  const dist = (streams * r.dist) / 100, share = (streams * r.share) / 100, net = streams - dist - share, parts = t.split.map(p => ({ name: p.name, role: p.role, pct: p.pct, eur: (net * p.pct) / 100 })), label = parts.filter(p => p.role === 'Label').reduce((a, p) => a + p.eur, 0);
  const videos = tests + later, reposts = f.reposts * r.repost, spent = videos + reposts, got = label + tickets + shows;
  return { streams, tickets, shows, into: streams + tickets + shows, dist, share, net, parts, artist: parts.filter(p => p.role === 'Artist').reduce((a, p) => a + p.eur, 0) + (f.shows * r.show * (100 - r.showCut)) / 100, label, videos, reposts, spent, left: got - spent, back: spent ? (got / spent) * 100 : 0, worth, price };
}
export type Gate = { id: keyof Need; name: string; have: number; need: number; ok: boolean; unit: string };
const GATE: Record<keyof Need, [string, string]> = { videos: ['Test videos', ''], taps: ['Taps per 1,000 views', ''], free: ['Free videos', ''], back: ['Money back', '%'] };
export function gatesOf(f: Facts, m: Money, step: number): Gate[] {
  const need = STEPS[step - 1]?.need ?? {}, have = { videos: f.paid, taps: f.views > 500 ? (f.taps / f.views) * 1000 : 0, free: f.free, back: m.back };
  return (Object.keys(need) as (keyof Need)[]).map(id => ({ id, name: GATE[id][0], unit: GATE[id][1], have: have[id], need: need[id]!, ok: have[id] >= need[id]! }));
}
/** climb = every gate is open. stop = the days are over and it still fails. wait = give it time. */
export function verdict(t: Track, gates: Gate[], now: number): 'climb' | 'stop' | 'wait' | 'top' {
  if (t.step >= 5) return 'top'; if (gates.length && gates.every(g => g.ok)) return 'climb';
  return t.step === 1 && now - t.stepAt > (STEPS[0].days - 2) * 864e5 && gates.filter(g => g.ok).length < 2 ? 'stop' : 'wait';
}

/* ---------- the best videos, and who should repost them ---------- */
const HOOKS: [string, Media][] = [['Sunset, last chorus', { p: 'sunset' }], ['The whole train sings it', { p: 'coast' }], ['Everybody knows this line', { v: 'hands', p: 'crowd' }], ['My city at night', { p: 'night' }], ['Two friends, one headphone', { p: 'people' }], ['First swim of the year', { p: 'island' }], ['Dancing on the promenade', { p: 'promenade' }], ['We waited for this drop', { v: 'smoke', p: 'night' }], ['Fireworks on the last beat', SCENE.fireworks], ['Five in the morning', SCENE.sunrise], ['The wheel, the sea, this song', { p: 'wheel' }], ['Packing for the beach', { p: 'camp' }]];
export type SongVideo = { id: string; song: string; code: string; name: string; cc: string; city: string; hook: string; media: Media; views: number; taps: number; url?: string; repost?: Repost };
export function songVideos(s: State, t: Track, now: number, n = 12): SongVideo[] {
  const out: SongVideo[] = [], tagged = new Map(s.reposts.filter(x => x.song === t.id).map(x => [x.video, x])), used = new Set<string>(), { taps } = likes(t), chief = s.artists.get(t.by)?.name ?? '', fit = new Set(t.sure ?? []);
  for (const p of s.posts) if (p.song === t.id) { const c = s.creators.get(p.code); if (c) out.push({ id: p.id, song: t.id, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, hook: p.title, media: { p: 'people' }, views: p.views, taps: p.link ? (s.links.get(p.link)?.clicks ?? 0) : 0, url: p.url, repost: tagged.get(p.id) }); }
  for (const l of legsOf(t, now)) {
    const open = STEPS[l.step - 1].cc, show = Math.min(l.base ? 60 : 30, l.plan), ten = l.step === 1 && !l.base ? (s.collabs.find(x => x.song === t.id && x.plan === 'first')?.asked ?? []) : [], key = (c: { code: string; niche: string }) => (ten.includes(c.code) ? ten.indexOf(c.code) / 1e6 : 1 + hash(t.id + c.code) / (fit.has(c.niche) ? 3 : 1));
    const cs = [...s.creators.values()].filter(c => c.demo && c.code !== STAR && c.posts && !used.has(c.code) && (!open || open.includes(c.cc)) && c.status === 'approved').sort((a, b) => key(a) - key(b)).slice(0, show), size = cs.map(c => c.median ** 0.6 * (0.5 + rng(hash(t.id + 'w' + c.code))() ** 2 * 5)), all = (size.reduce((a, x) => a + x, 0) * l.plan) / Math.max(1, cs.length);
    const made = cs.slice(0, l.base ? show : l.paid + l.free).map((c, i): SongVideo => { const g = rng(hash(t.id + 'v' + c.code)), [hook, media] = HOOKS[(hash(t.id) + (used.size + i) * 5) % HOOKS.length], views = Math.round(l.base ? c.median * (0.5 + g() * g() * 5) : (l.views * size[i]) / all); return { id: `${t.id}~${c.code}`, song: t.id, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, hook, media, views, taps: Math.round((views * taps * (0.45 + g() * 1.3)) / 1000) }; }); cs.forEach(c => used.add(c.code));
    // The paid videos of a small song cannot have more views than the song itself.
    if (l.base) { const k = Math.min(1, (l.views * 0.8) / Math.max(1, made.reduce((a, v) => a + v.views, 0))); for (const v of made) { v.views = Math.round(v.views * k); v.taps = Math.round(v.taps * k); } }
    made.sort((a, b) => b.taps - a.taps); let left = l.base ? (raw.get(t.id)?.[12] ?? 0) : 0;
    made.forEach((v, i) => { const mine = tagged.get(v.id); if (mine) v.repost = mine; else if (left > 0 && i % 2 === 1) { left--; const who = t.real || i % 3 === 0 ? 'festival' : 'artist'; v.repost = { id: 'r' + v.id, song: t.id, video: v.id, code: v.code, who, by: who === 'festival' ? 'Beach, Please!' : chief, status: 'done', at: now - (i + 1) * 5 * 36e5, views: Math.round(v.views * (0.5 + (i % 5) * 0.22)) }; } }); out.push(...made);
  }
  return out.sort((a, b) => b.taps - a.taps).slice(0, n);
}
export type Brought = { code: string; name: string; cc: string; views: number; taps: number; went: Record<Shop, number>; plays?: number };
/** Who sent listeners to a song: taps on each creator's own song link, then the shop each listener chose. The shops tell nobody who pressed play, so plays are an estimate:
 *  the extra streams in the creator's country in the week after the video, shared by views. */
export function broughtBy(s: State, t: Track, now: number, n = 8, real = false): Brought[] {
  const { stick } = likes(t), out = new Map<string, Brought>(), WEEK = 7 * 864e5, first = new Map<string, number>();
  if (!real) for (const v of songVideos(s, t, now, 400)) if (v.id.includes('~')) { const g = rng(hash(v.id + 'out')), on = v.taps * (0.62 + g() * 0.2), a = 0.56 + g() * 0.14, b = 0.1 + g() * 0.08; out.set(v.code, { code: v.code, name: v.name, cc: v.cc, views: v.views, taps: v.taps, went: { spotify: Math.round(on * a), apple: Math.round(on * b), youtube: Math.round(on * (1 - a - b)) }, plays: Math.round((v.views * stick * (0.8 + g() * 0.4)) / 1000) }); }
  const row = (code: string) => { const c = s.creators.get(code); if (!c || (real && c.demo)) return; if (!out.has(code)) out.set(code, { code, name: c.name, cc: c.cc, views: 0, taps: 0, went: { spotify: 0, apple: 0, youtube: 0 } }); return out.get(code)!; };
  for (const l of s.links.values()) if (l.to === 'song:' + t.id) { const x = row(l.code); if (x) x.taps += l.clicks; }
  for (const p of s.posts) if (p.song === t.id) { const x = row(p.code); if (x) { x.views += p.views; first.set(p.code, Math.min(first.get(p.code) ?? p.at, p.at)); } }
  for (const [k, v] of s.listens) { const [song, code, shop] = k.split(' '); if (song === t.id) { const x = row(code); if (x) x.went[shop as Shop] += v; } }
  for (const [code, at] of first) {
    const x = out.get(code)!; if (t.demo) { x.plays = Math.round((x.views * stick) / 1000); continue; }
    const days = s.streams.filter(y => y.song === t.id && y.cc === x.cc).map(y => [Date.parse(y.day), y.n] as const), part = (from: number, to: number) => days.filter(([d]) => d >= from && d < to), after = part(at, at + WEEK), before = part(at - WEEK, at); if (!after.length) continue;
    const usual = before.length ? before.reduce((a, [, y]) => a + y, 0) / before.length : 0, extra = Math.max(0, after.reduce((a, [, y]) => a + y, 0) - usual * after.length), near = [...first].filter(([c, d]) => out.get(c)!.cc === x.cc && Math.abs(d - at) < WEEK).reduce((a, [c]) => a + out.get(c)!.views, 0);
    x.plays = Math.round(near ? (extra * x.views) / near : 0);
  }
  return [...out.values()].filter(x => x.taps || x.views).sort((a, b) => b.taps - a.taps || b.views - a.views).slice(0, n);
}
/** A bigger artist whose fans live where this song already works. */
export function biggerFor(s: State, t: Track) { const me = t.step; return [...s.tracks.values()].filter(x => x.step > me && !x.stopped && x.by !== t.by).sort((a, b) => a.step - b.step)[0]; }

/* ---------- songs as the rest of the app knows them ---------- */
export type SongNow = { id: string; title: string; artist: string; by: string; mood: string; step: number; tier: 1 | 2 | 3; pay: number; perVideo: boolean; price: number; demo: boolean; sound?: number; count: number; /** The song on Apple Music, for a real artist of the label. */ apple?: string };
/** Songs that came in here first, then the label's artists, then the invented new ones. */
const rank = (x: { demo: boolean; apple?: string }) => (!x.demo ? 0 : x.apple ? 1 : 2);
export function songsNow(s: State, now = Date.now()): SongNow[] {
  const r = rulesNow(s); return [...s.tracks.values()].filter(t => t.step > 0 && !t.stopped).map(t => { const f = factsOf(s, t, now), m = moneyOf(f, t, r); return { id: t.id, title: t.title, artist: s.artists.get(t.by)?.name ?? 'Artist', by: t.by, mood: t.mood, step: t.step, tier: Math.max(1, Math.min(3, t.step - 1)) as 1 | 2 | 3, pay: t.step === 1 ? r.test : m.price, perVideo: t.step === 1, price: m.price, demo: t.demo, sound: t.sound, count: f.paid, apple: t.real?.apple }; }).sort((a, b) => rank(a) - rank(b) || b.step - a.step);
}
export const songOf = (s: State, id: string) => { const t = s.tracks.get(id); return t ? { id: t.id, title: t.title, artist: s.artists.get(t.by)?.name ?? 'Artist' } : undefined; };
export const openIn = (x: { step: number }, cc: string) => { const c = STEPS[Math.max(0, x.step - 1)].cc; return !c || c.includes(cc); };
export function songCard(s: State, t: Track, now: number, real = false) {
  const f = factsOf(s, t, now, real), m = moneyOf(f, t, rulesNow(s)), gates = gatesOf(f, m, t.step), a = s.artists.get(t.by);
  return { ...t, artist: a?.name ?? 'Artist', city: a?.city ?? '', fans: a?.followers ?? 0, hears: a?.listeners ?? 0, f, m, gates, say: t.step ? verdict(t, gates, now) : ('wait' as const) };
}

/* ---------- lines in the ledger ---------- */
export function applyLabel(s: State, r: Row): boolean {
  const d = r.data, at = r.at, t = s.tracks.get(d.id ?? d.song), say = (text: string) => s.moments.push({ kind: 'drop', text, at, demo: false });
  switch (r.type) {
    case 'artist': s.artists.set(d.a.id, { ...d.a, at, demo: false }); return true;
    case 'track': s.tracks.set(d.t.id, { ...d.t, at, stepAt: at, step: 0, demo: false }); say(`New song: ${d.t.title}`); return true;
    case 'sound': s.sounds.set(d.id, d.b64); if (t) t.sound = at; return true;
    case 'splitok': if (t?.split[d.i]) t.split[d.i].ok = true; return true;
    case 'trackstep': if (t) { t.step = d.step; t.stepAt = at; t.ran = [...(t.ran ?? []), [d.step, at]]; t.stopped = undefined; t.why = undefined; say(`${t.title} is now in ${STEPS[d.step - 1].name}`); } return true;
    case 'trackstop': if (t) { t.stopped = at; t.why = d.why; } return true;
    case 'songcount': if (t) t.count = d.videos; return true;
    case 'show': if (t) t.shows = (t.shows ?? 0) + 1; return true;
    case 'trackset': if (t) Object.assign(t, d.isrc !== undefined ? { isrc: d.isrc } : {}, d.spotify ? { spotify: d.spotify } : {}, d.out ? { out: d.out } : {}); return true;
    case 'listen': { const k = `${d.song} ${d.code} ${d.to}`; s.listens.set(k, (s.listens.get(k) ?? 0) + 1); return true; }
    case 'streams': { const list = d.list as Streams[], key = (x: Streams) => `${x.song} ${x.cc} ${x.day}`, same = new Set(list.map(key)); s.streams = s.streams.filter(x => !same.has(key(x))); s.streams.push(...list); return true; }
    case 'repost': s.reposts = s.reposts.filter(x => x.video !== d.video); s.reposts.push({ ...(d as Repost), status: 'asked', views: 0, at }); return true;
    case 'reposted': {
      const x = s.reposts.find(y => y.id === d.id); if (!x || x.status === 'done') return true; x.status = d.no ? 'no' : 'done'; x.url = d.url; x.at = at; const c = s.creators.get(x.code); if (d.no || !c) return true;
      c.tickets += rulesNow(s).repostTickets; c.earned += rulesNow(s).repost; s.moments.push({ kind: 'post', text: `${x.by} reposted ${c.name}`, at, code: c.code, city: c.city, demo: false }); return true;
    }
    case 'artistgone': { const a = s.artists.get(d.id); if (a) { Object.assign(a, { name: 'Former artist', left: true, email: undefined, handle: undefined, keyHash: undefined }); for (const x of s.tracks.values()) if (x.by === a.id) { x.stopped = at; s.sounds.delete(x.id); } } return true; }
  }
  return false;
}
/** Rows from a statement: song, country, day, streams, and money if it is there. Comma, semicolon or tab. */
export function readStreams(text: string, s: State): { list: Streams[]; bad: number } {
  const list: Streams[] = []; let bad = 0, names = new Map([...s.tracks.values()].flatMap(t => [[t.id.toLowerCase(), t.id], [t.title.toLowerCase(), t.id]]));
  for (const line of text.split(/\r?\n/).slice(0, 5000)) { if (!line.trim()) continue; const c = line.split(/[;\t]|,(?=\S)/).map(x => x.trim().replace(/^"|"$/g, '')), song = names.get((c[0] ?? '').toLowerCase()), cc = (c[1] ?? '').toUpperCase(), n = Math.round(Number((c[3] ?? '').replace(/[ .](?=\d{3}\b)/g, ''))), eur = Number((c[4] ?? '').replace(',', '.')); if (!song || !COUNTRIES[cc] || !/^\d{4}-\d{2}-\d{2}$/.test(c[2] ?? '') || !(n >= 0 && n < 1e9)) { bad++; continue; } list.push({ song, cc, day: c[2], n, ...(c[4] && eur >= 0 ? { eur } : {}) }); }
  return { list, bad };
}
export const coverOf = (id: string) => photo((['coast', 'sunset', 'dusk', 'galmoon', 'wheel', 'island', 'promenade', 'planets', 'blue', 'nebula'] as const)[hash(id) % 10], true);
