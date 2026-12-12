// Every number has a source. Taps and tickets arrive by themselves; once a night this file asks the others and decides what happened with every song.
import { lineIn } from './lines.ts';
import { songCard, type Track } from './label.ts';
import { send } from './mail.ts';
import { langOfCreator, notify } from './push.ts';
import { spotOf, PATH } from './steps.ts';
import { sync, write, type State } from './store.ts';

const DAY = 864e5, SC = 'https://customer.api.soundcharts.com';
export type Source = { id: string; what: string; from: string; when: string; on: boolean; needs: string };
/** What feeds which number, in the words of the team. */
export function sources(s: State, now: number): Source[] {
  const web = !!process.env.VERCEL, fresh = s.streams.some(x => now - Date.parse(x.day) < 4 * DAY);
  return [
    { id: 'taps', what: 'Visits and taps', from: 'Our own links', when: 'Live', on: true, needs: '' },
    { id: 'roster', what: 'Artists, titles, the 30 seconds and the official video', from: 'The label’s site, Apple Music and YouTube, 12 December 2026', when: 'Once', on: true, needs: '' },
    { id: 'listen', what: 'Who went on to Spotify, Apple Music or YouTube Music', from: 'Each creator’s own song link', when: 'Live', on: true, needs: '' },
    { id: 'tickets', what: 'Tickets and sales', from: 'The ticket shop reports every order', when: 'Live', on: !web || !!process.env.WEBHOOK_KEY, needs: 'The shop’s secret key' },
    { id: 'youtube', what: 'YouTube views', from: 'YouTube’s official API', when: 'Every night', on: !!process.env.YOUTUBE_API_KEY, needs: 'A free key from Google' },
    { id: 'streams', what: 'Streams by country', from: 'The label’s distributor, the report they are paid from', when: 'Every night', on: fresh, needs: 'The daily file, sent to us or loaded here' },
    { id: 'sounds', what: 'TikTok videos, Reels and Spotify total of a song', from: 'Soundcharts API', when: 'Every night', on: soundsOn(), needs: 'A plan from $50 a month' },
    { id: 'tiktok', what: 'TikTok and Instagram views', from: 'Their official APIs, after the creator connects', when: 'Every night', on: false, needs: 'TikTok and Meta must approve the app first' },
  ];
}

/* ---------- sounds: how many videos use a song, how often it plays ---------- */
export const soundsOn = () => !!(process.env.SOUNDCHARTS_ID && process.env.SOUNDCHARTS_KEY);
type Plots = { items?: { date: string; plots: { identifier: string; value: number }[] }[] };
/** One song has many copies on a platform. Copies of a sound add up; copies of a recording show the same number. */
export function newest(j: Plots | null, how: 'sum' | 'max'): number | undefined {
  const last = new Map<string, number>(); for (const x of j?.items ?? []) for (const p of x.plots ?? []) if (!last.has(p.identifier)) last.set(p.identifier, p.value);
  if (!last.size) return undefined; const v = [...last.values()]; return how === 'sum' ? v.reduce((a, n) => a + n, 0) : Math.max(...v);
}
const ask = async (path: string) => {
  for (let i = 0; i < 3; i++) try { const r = await fetch(SC + path, { headers: { 'x-app-id': process.env.SOUNDCHARTS_ID!, 'x-api-key': process.env.SOUNDCHARTS_KEY! }, signal: AbortSignal.timeout(9000) }); if (r.ok) return await r.json(); if (r.status === 403 || r.status === 404) return null; } catch { /* no answer: once more */ }
  return null;
};
export const findSong = async (isrc: string): Promise<string | undefined> => (await ask(`/api/v2.55/song/by-isrc/${encodeURIComponent(isrc)}`))?.object?.uuid;
export async function countsOf(id: string): Promise<{ videos?: number; reels?: number; spotify?: number }> {
  const [t, i, p] = await Promise.all(['tiktok', 'instagram', 'spotify'].map(k => ask(`/api/v2/song/${id}/audience/${k}?limit=5`)));
  return { videos: newest(t, 'sum'), reels: newest(i, 'sum'), spotify: newest(p, 'max') };
}

/* ---------- the night ---------- */
export type Night = { at: number; youtube: number; songs: number; climb: string[]; stop: string[]; wrote: number };
const due = (t: Track) => t.step > 0 && !t.stopped;
/** Runs once a night, or when the team presses Load now. A second run on the same day adds nothing twice. */
export async function night(origin: string, now = Date.now()): Promise<Night> {
  const s = await sync(), out: Night = { at: now, youtube: 0, songs: 0, climb: [], stop: [], wrote: 0 }, day = new Date(now).toISOString().slice(0, 10);

  const tube = s.posts.filter(p => p.url?.includes('youtube.com/watch?v='));
  if (process.env.YOUTUBE_API_KEY) for (let i = 0; i < tube.length; i += 50) {
    const part = tube.slice(i, i + 50), id = (u?: string) => u?.split('v=')[1]?.slice(0, 11) ?? '';
    try { const r = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${part.map(p => id(p.url)).join(',')}&key=${process.env.YOUTUBE_API_KEY}`, { signal: AbortSignal.timeout(9000) }), seen = new Map<string, number>(((await r.json()).items ?? []).map((x: any) => [x.id, +x.statistics.viewCount || 0])); for (const p of part) { const v = seen.get(id(p.url)); if (v !== undefined && v !== p.views) { await write('views', { id: p.id, views: v }); out.youtube++; } } } catch { /* YouTube did not answer: the old number stays until tomorrow */ }
  }

  if (soundsOn()) for (const t of [...s.tracks.values()].filter(x => due(x) && x.isrc)) {
    const id = await findSong(t.isrc!); if (!id) continue; const x = await countsOf(id); const videos = (x.videos ?? 0) + (x.reels ?? 0); if (videos && videos !== t.count) await write('songcount', { id: t.id, videos });
    // The distributor’s report knows the countries. Without it, the growth of the public total is counted as streams from anywhere.
    const exact = s.streams.some(y => y.song === t.id && y.cc !== 'WW' && now - Date.parse(y.day) < 4 * DAY);
    if (x.spotify) { if (!exact && t.spotify && x.spotify > t.spotify) await write('streams', { list: [{ song: t.id, cc: 'WW', day, n: x.spotify - t.spotify }] }); await write('trackset', { id: t.id, spotify: x.spotify }); } out.songs++;
  }

  for (const t of s.tracks.values()) if (due(t)) { const say = songCard(s, t, now).say; if (say === 'climb') out.climb.push(t.id); if (say === 'stop') out.stop.push(t.id); }

  // Somebody who joined and got stuck hears the next step in their own language, at most once a week.
  for (const c of [...s.creators.values()].filter(x => !x.demo && !x.left && x.status === 'approved').slice(0, 300)) {
    const p = spotOf(s, c, now), stop = PATH.creator.stops[p.at]; if (!stop.days || now - p.since < stop.days * DAY || now - (s.nudges.get(c.code) ?? 0) < 7 * DAY) continue;
    const l = langOfCreator(c), flow = p.at >= 3 ? 'again' as const : 'first' as const; await write('nudge', { code: c.code });
    if (c.email) await send(c.email, flow, l, { name: c.name, link: `${origin}/${c.slug}`, hook: lineIn(l, p.at >= 3 ? 'price' : 'trip').hook }, c.code); out.wrote++;
  }

  await write('night', out); const title = (ids: string[]) => ids.map(id => s.tracks.get(id)?.title).join(', ');
  if (out.climb.length || out.stop.length) await notify(x => !!x.team, () => ({ title: out.climb.length ? `Ready to climb: ${title(out.climb)}` : `Not working: ${title(out.stop)}`, body: 'Open Songs and decide.', url: '/hq/songs', tag: 'night' }));
  return out;
}

