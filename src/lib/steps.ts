// Three ways in, and the shortest way to the first money on each. The app shows a person the next step, the team sees who is stuck.
import { CITIES } from './geo.ts';
import { STEPS } from './label.ts';
import { hash } from './rand.ts';
import type { Creator } from './seed.ts';
import type { State } from './store.ts';

export type PathId = 'creator' | 'clipper' | 'artist';
type Stop = { id: string; name: string; days: number; nudge: string };
/** days: how long a person may stay on the step before the team hears about it. */
export const PATH: Record<PathId, { name: string; goal: string; stops: Stop[] }> = {
  creator: { name: 'Creators', goal: 'First ticket sold', stops: [
    { id: 'join', name: 'Signed up', days: 1, nudge: 'Check the profile' }, { id: 'ok', name: 'Approved', days: 1, nudge: 'Make the first link' }, { id: 'link', name: 'Own link', days: 2, nudge: 'Post the first video' }, { id: 'post', name: 'First video', days: 4, nudge: 'Put the link in the bio' }, { id: 'taps', name: '25 taps', days: 7, nudge: 'Try the idea that sells in their country' }, { id: 'sale', name: 'First ticket', days: 0, nudge: '' } ] },
  clipper: { name: 'Clippers', goal: 'First clip paid', stops: [
    { id: 'join', name: 'Signed up', days: 1, nudge: 'Answer the 3 questions' }, { id: 'rules', name: '3 questions', days: 1, nudge: 'Take the first clip' }, { id: 'take', name: 'First clip taken', days: 2, nudge: 'Post it and paste the link' }, { id: 'post', name: 'Clip posted', days: 9, nudge: 'Wait for the count on day 7' }, { id: 'count', name: 'Views counted', days: 3, nudge: 'Approve the payment' }, { id: 'paid', name: 'First clip paid', days: 0, nudge: '' } ] },
  artist: { name: 'Artists', goal: 'Open in all of Europe', stops: [
    { id: 'send', name: 'Song sent', days: 2, nudge: 'Get every yes on the split' }, { id: 'split', name: 'Split agreed', days: 2, nudge: 'Listen and start the test' }, { id: 't1', name: 'Test', days: 14, nudge: 'Climb or stop' }, { id: 't2', name: 'Home', days: 30, nudge: 'Open the neighbours' }, { id: 't3', name: 'Neighbours', days: 45, nudge: 'Open Europe' }, { id: 't4', name: 'Europe', days: 0, nudge: '' } ] },
};
export type Spot = { id: string; code: string; name: string; cc: string; city: string; at: number; since: number; demo: boolean; stuck: boolean; nudged?: number; score: number };
const DAY = 864e5;
/** How far a creator has come on one path, and since when. */
export function spotOf(s: State, c: Creator, path: 'creator' | 'clipper', now: number): { at: number; since: number } {
  const mine = s.posts.filter(p => p.code === c.code), links = [...s.links.values()].filter(l => l.code === c.code), last = (a: number[]) => Math.max(c.joined, ...a), r = hash(c.code + path) % 100, old = Math.max(0, now - c.joined), guess = (n: number) => c.joined + old * (0.15 + ((hash(c.code + n) % 70) / 100));
  if (path === 'creator') {
    if (c.status === 'check') return { at: 0, since: c.joined }; if (c.sold > 0) return { at: 5, since: c.demo ? guess(5) : last(s.sales.filter(x => x.code === c.code).slice(0, 1).map(x => x.at)) };
    if (c.clicks >= 25 && c.posts) return { at: 4, since: c.demo ? guess(4) : last(mine.map(p => p.at)) }; if (c.posts) return { at: 3, since: c.demo ? guess(3) : last(mine.map(p => p.at)) };
    if (links.length || (c.demo && r < 46)) return { at: 2, since: c.demo ? guess(2) : last(links.map(l => l.at)) }; return { at: 1, since: c.joined };
  }
  const clips = mine.filter(p => p.clip), took = s.licences.filter(l => l.code === c.code);
  if (clips.some(p => p.status === 'paid')) return { at: 5, since: last(clips.map(p => p.at)) }; if (clips.some(p => now - p.at > 7 * DAY)) return { at: 4, since: last(clips.map(p => p.at + 7 * DAY)) }; if (clips.length) return { at: 3, since: last(clips.map(p => p.at)) }; if (took.length) return { at: 2, since: last(took.map(l => l.at)) };
  if (c.demo) { const at = c.posts ? (r < 52 ? 5 : r < 60 ? 4 : r < 78 ? 3 : 2) : r < 40 ? 0 : r < 70 ? 1 : 2; return { at, since: guess(at) }; }
  return s.rules.has(c.code) ? { at: 1, since: s.rules.get(c.code)! } : { at: 0, since: c.joined };
}
export function spots(s: State, path: PathId, real: boolean, now: number): Spot[] {
  const stops = PATH[path].stops, late = (at: number, since: number) => stops[at].days > 0 && now - since > stops[at].days * DAY;
  if (path === 'artist') return [...s.tracks.values()].filter(t => !t.stopped && (!real || !t.demo)).map(t => { const a = s.artists.get(t.by)!, at = t.step ? Math.min(5, t.step + 1) : t.split.every(p => p.ok) ? 1 : 0; return { id: t.id, code: t.by, name: `${a.name}, ${t.title}`, cc: 'RO', city: t.step ? STEPS[t.step - 1].name : a.city, at, since: t.stepAt, demo: t.demo, stuck: late(at, t.stepAt), nudged: s.nudges.get(t.id), score: a.followers }; });
  return [...s.creators.values()].filter(c => !c.left && c.status !== 'paused' && (!real || !c.demo) && c.doors.includes(path === 'clipper' ? 'clips' : 'tickets')).map(c => { const { at, since } = spotOf(s, c, path, now); return { id: c.code, code: c.code, name: c.name, cc: c.cc, city: CITIES[c.city].name, at, since, demo: c.demo, stuck: late(at, since), nudged: s.nudges.get(c.code), score: c.fit }; });
}
export function pathNow(s: State, path: PathId, real: boolean, now: number) {
  const all = spots(s, path, real, now), stops = PATH[path].stops, reach = stops.map((_, i) => all.filter(x => x.at >= i).length);
  return { id: path, name: PATH[path].name, goal: PATH[path].goal, all: all.length, stops: stops.map((x, i) => { const here = all.filter(y => y.at === i), days = here.map(y => (now - y.since) / DAY).sort((a, b) => a - b); return { ...x, reach: reach[i], go: i ? reach[i] / Math.max(1, reach[i - 1]) : 1, here: here.length, stuck: here.filter(y => y.stuck).length, wait: days.length ? days[days.length >> 1] : 0 }; }), stuck: all.filter(x => x.stuck).sort((a, b) => Number(a.demo) - Number(b.demo) || Number(!!a.nudged) - Number(!!b.nudged) || b.at - a.at || b.score - a.score) };
}
/** The three questions a clipper answers once. Right answers: yes, no, no. */
export const ANSWERS = [true, false, false];
