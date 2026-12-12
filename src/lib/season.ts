// The last three months, day by day, and who brought them: creators, cities, countries, platforms.
// A sample creator's numbers are spread over the days since they joined, so the curves, the boards and the totals always agree.
import { EVENTS, eventById, levelFor } from './brand.ts';
import { CITIES, COUNTRIES } from './geo.ts';
import { hash } from './rand.ts';
import { HOURS, type Day, type Key } from './reach.ts';
import { recNow } from './recs.ts';
import { SEASON, T0, type Creator } from './seed.ts';
import { dropNow, inWorld, type State, type W } from './store.ts';

const DAY = 864e5, KEYS: Key[] = ['v', 'c', 't', 'e'], WEEK = [1.1, 0.94, 0.91, 0.94, 0.98, 1.05, 1.08];
/** The sample's strong days, by days before Friday 11 December: names announced, prices that changed on 1 November and 9 December. */
const HOT: Record<'v' | 'c' | 't', Record<number, number>> = {
  v: { 40: 1.7, 39: 1.4, 24: 1.5, 23: 1.25, 10: 1.4, 9: 1.2, 2: 1.6, 1: 1.35, 0: 1.15 },
  c: { 40: 2.2, 39: 1.6, 24: 1.7, 23: 1.3, 10: 1.6, 9: 1.3, 2: 2.1, 1: 1.6, 0: 1.25 },
  t: { 40: 4.6, 39: 2.2, 24: 2.1, 23: 1.4, 10: 1.9, 9: 1.3, 2: 4.2, 1: 2.3, 0: 1.4 },
};
/** The sample's one campaign stands for every announcement of the season: its results arrive on those days and the three after each. */
const CALLS: [ago: number, part: number][] = [[40, 0.15], [24, 0.16], [10, 0.19], [2, 0.24], [0, 0.26]], TAIL = [0.5, 0.25, 0.15, 0.1];
/** Midnight of the first of the 90 days. The last one is today. */
const begin = (now: number) => T0 + (Math.max(0, Math.floor((now - T0) / DAY)) - SEASON + 1) * DAY;
/** How strong each day was, and how much is left from a day on. Today counts only the hours that passed. */
function wave(k: 'v' | 'c' | 't', now: number) {
  const a = begin(now), hour = (now - (a + (SEASON - 1) * DAY)) / 36e5, all = HOURS.reduce((x, h) => x + h, 0), part = HOURS.reduce((x, h, i) => x + h * Math.max(0, Math.min(1, hour - i)), 0) / all, left = Array(SEASON + 1).fill(0) as number[];
  const w = Array.from({ length: SEASON }, (_, i) => { const at = a + i * DAY, ago = Math.round((T0 - at) / DAY) - 1; return (0.86 + (hash(k + at) % 100) / 360) * WEEK[new Date(at + DAY / 2).getUTCDay()] * (HOT[k][ago] ?? 1) * (i === SEASON - 1 ? part : 1); });
  for (let i = SEASON - 1; i >= 0; i--) left[i] = left[i + 1] + w[i]; return { w, left };
}
const firstDay = (c: Creator, now: number) => Math.max(0, Math.min(SEASON - 2, Math.floor((c.joined - begin(now)) / DAY)));
/** Of a sample creator's tickets, how many were sold in the last seven days. */
export function lastWeek(now: number) { const { left } = wave('t', now); return (c: Creator) => { const a = firstDay(c, now); return Math.round((c.seeded * left[Math.max(a, SEASON - 7)]) / left[a]); }; }

type Sum = { v: number; c: number; t: number; e: number };
const none = (): Sum => ({ v: 0, c: 0, t: 0, e: 0 });
/** The best ten by views and the best ten by tickets. */
const best = <T extends Sum>(l: T[]) => [...new Set([...[...l].sort((a, b) => b.v - a.v).slice(0, 10), ...[...l].sort((a, b) => b.t - a.t || b.v - a.v).slice(0, 10)])].map(x => ({ ...x, v: Math.round(x.v), c: Math.round(x.c), t: Math.round(x.t), e: Math.round(x.e) }));

export function season(s: State, real: boolean, now: number, w?: W) {
  const a = begin(now), days: Day[] = Array.from({ length: SEASON }, (_, i) => ({ at: a + i * DAY, v: [0, 0], c: [0, 0], t: [0, 0], e: [0, 0] })), lately = SEASON - 30, W3 = { v: wave('v', now), c: wave('c', now), t: wave('t', now) }, of = (k: Key) => W3[k === 'e' ? 't' : k];
  const shows = new Map<string, [Sum, Sum]>(EVENTS.map(x => [x.id, [none(), none()]])), person = new Map<string, [Sum, Sum]>(), side = (ev: string) => (eventById(ev).world === 'bp' ? 0 : 1) as 0 | 1;
  const add = (code: string | null, k: Key, at: number, x: number, ev: string) => { const i = Math.max(0, Math.min(SEASON - 1, Math.floor((at - a) / DAY))), p = code && person.get(code); days[i][k][side(ev)] += x; for (const y of [p, shows.get(ev)]) if (y) { y[1][k] += x; if (i >= lately) y[0][k] += x; } };
  const cs = [...s.creators.values()].filter(c => (!real || !c.demo) && inWorld(c.ev, w)), start = Object.fromEntries(KEYS.map(k => [k, [Array(SEASON).fill(0), Array(SEASON).fill(0)]])) as Record<Key, [number[], number[]]>;
  for (const c of cs) person.set(c.code, [none(), none()]);

  // What happened here, one by one.
  const clicks = new Map<string, number>(), seen = new Map<string, number>();
  for (const r of s.real) if (r.type === 'click' && person.has(r.data.code)) { const c = s.creators.get(r.data.code)!; clicks.set(c.code, (clicks.get(c.code) ?? 0) + 1); add(c.code, 'c', r.at, 1, c.ev); }
  for (const p of s.posts) { const c = s.creators.get(p.code); if (!c || !person.has(c.code) || (c.demo && p.at < T0)) continue; seen.set(c.code, (seen.get(c.code) ?? 0) + p.views); add(c.code, 'v', p.at, p.views, c.ev); }
  for (const x of s.sales) { if (x.self || (real && x.demo) || !inWorld(x.ev, w)) continue; add(x.code, 't', x.at, x.qty, x.ev); add(x.code, 'e', x.at, x.eur, x.ev); }
  if (!real) for (const d of s.drops) { if (!inWorld(d.ev, w)) continue; const x = dropNow(d, now), when: [number, number][] = d.at < T0 ? CALLS.flatMap(([ago, part]) => TAIL.map((y, j) => [T0 - (ago + 0.5 - j) * DAY, part * y] as [number, number])) : [[d.at, 1]]; for (const [at, y] of when) { add(null, 'v', at, x.views * y, d.ev); add(null, 't', at, x.tickets * y, d.ev); add(null, 'e', at, x.tickets * y * eventById(d.ev).eur, d.ev); } }
  if (!real) for (const r of s.recs) { if (!inWorld(r.ev, w)) continue; const x = recNow(s, r, now).demo, n = Math.max(1, Math.ceil((Math.min(now, r.at + r.secs * 1000) - r.at) / DAY)); for (let j = 0; j < n; j++) { const at = r.at + j * DAY; add(null, 'v', at, x.views / n, r.ev); add(null, 'c', at, x.clicks / n, r.ev); add(null, 't', at, x.tickets / n, r.ev); add(null, 'e', at, (x.tickets * eventById(r.ev).eur) / n, r.ev); } }

  // The rest of a creator's numbers: spread from the day they joined.
  for (const c of cs) {
    const p = person.get(c.code)!, rest: Sum = { v: Math.max(0, c.views - (seen.get(c.code) ?? 0)), c: Math.max(0, c.clicks - (clicks.get(c.code) ?? 0)), t: c.seeded, e: c.seeded * eventById(c.ev).eur };
    if (!c.demo) { if (rest.c) add(c.code, 'c', c.joined, rest.c, c.ev); continue; }
    const first = firstDay(c, now);
    for (const k of KEYS) { if (!rest[k]) continue; const { left } = of(k); start[k][side(c.ev)][first] += rest[k] / left[first]; for (const y of [p, shows.get(c.ev)]) if (y) { y[1][k] += rest[k]; y[0][k] += (rest[k] * left[Math.max(first, lately)]) / left[first]; } }
  }
  for (const k of KEYS) for (const z of [0, 1] as const) { let run = 0; for (let i = 0; i < SEASON; i++) { run += start[k][z][i]; days[i][k][z] += run * of(k).w[i]; } }

  const board = (r: 0 | 1) => {
    const people = cs.map(c => ({ id: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, level: levelFor(c.tickets).n, ...person.get(c.code)![r] })), plat: Record<string, number> = {}, towns = CITIES.map(x => ({ id: x.name, name: x.name, cc: x.cc, n: 0, ...none() })), lands = new Map<string, Sum & { id: string; name: string; cc: string; n: number }>();
    cs.forEach((c, i) => { const x = people[i], l = lands.get(c.cc) ?? { id: c.cc, name: COUNTRIES[c.cc].name, cc: c.cc, n: 0, ...none() }, t = towns[c.city]; lands.set(c.cc, l); plat[c.platform] = (plat[c.platform] ?? 0) + x.v; for (const y of [l, t]) { y.n++; for (const k of KEYS) y[k] += x[k]; } });
    return { events: EVENTS.filter(x => !w || x.world === w).map(x => { const y = shows.get(x.id)![r]; return { id: x.id, name: x.name, world: x.world, t: Math.round(y.t), e: Math.round(y.e) }; }), creators: best(people.filter(x => x.v || x.t)), cities: best(towns.filter(x => x.v || x.t)), countries: best([...lands.values()].filter(x => x.v || x.t)), platforms: Object.entries(plat).sort((x, y) => y[1] - x[1]).map(([id, v]) => ({ id, v: Math.round(v) })), towns: r ? towns.map(x => Math.round(x.v)) : undefined };
  };
  const tidy = (x: number) => Math.round(x * 100) / 100;
  return { days: days.map(d => ({ at: d.at, v: d.v.map(Math.round), c: d.c.map(tidy), t: d.t.map(tidy), e: d.e.map(tidy) }) as Day), lately: board(0), all: board(1) };
}
