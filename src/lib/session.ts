import { cookies, headers } from 'next/headers';
import type { NextResponse } from 'next/server';
import type { Creator } from './seed.ts';
import { bySlug, sha, storage, write, type State } from './store.ts';
import { FORMATS, joinRuns } from './brand.ts';
import { fitScore, review } from './score.ts';
import { ROLES, type Artist, type Part, type Track } from './label.ts';
import { CITIES, COUNTRIES, pickLang } from './geo.ts';

export const MONTH = 30 * 24 * 3600;
export const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: !!process.env.VERCEL, path: '/', maxAge: MONTH };
/** Without a database every copy of the site has a memory of its own. So the sign-up also travels with the creator, and each copy can read it again. The score is counted anew. */
export const keepCard = (r: NextResponse, c: Partial<Creator>) => { if (storage() === 'postgres') return; const { code, slug, name, city, platform, runs, followers, median, perWeek, src, by, keyHash, handle, email, lang, rules, reuse } = c; r.cookies.set('ww_card', Buffer.from(JSON.stringify({ code, slug, name, city, platform, runs, followers, median, perWeek, src, by, keyHash, handle, email, lang, rules, reuse })).toString('base64url'), cookieOpts); };
function readCard(v?: string) {
  try {
    const x = JSON.parse(Buffer.from(v ?? '', 'base64url').toString()), city = int(x.city, 0, CITIES.length - 1), run = joinRuns(x.runs), p = { followers: int(x.followers, 0, 5e7), median: int(x.median, 0, 5e7), perWeek: int(x.perWeek, 0, 140) }, fit = fitScore(p).total, name = text(x.name, 24);
    return name.length < 2 ? undefined : { code: text(x.code, 12), slug: text(x.slug, 48), name, city, cc: CITIES[city].cc, platform: text(x.platform, 12), ...run, format: FORMATS[0], ...p, fit, status: review(p, fit), src: text(x.src, 24), by: text(x.by, 12) || undefined, keyHash: text(x.keyHash, 64), handle: text(x.handle, 40) || undefined, email: text(x.email, 90) || undefined, lang: text(x.lang, 2) || undefined, rules: int(x.rules, 0, 9e12) || undefined, reuse: x.reuse === true || undefined };
  } catch { return undefined; }
}
/** The signed-in creator: the cookie holds code~key, the ledger holds only the hash of the key. */
export async function me(s: State) {
  const jar = await cookies(), [code, key] = (jar.get('ww_me')?.value ?? '').split('~'); let c = s.creators.get(code ?? '');
  if (!c && key && storage() !== 'postgres') { const card = readCard(jar.get('ww_card')?.value); if (card?.code === code && card.keyHash === sha(key)) { if (bySlug(s, card.slug)) card.slug = ''; c = (await write('join', { c: card })).creators.get(code); } }
  return c?.keyHash && key && c.keyHash === sha(key) ? c : undefined;
}
/** The artist and the first song, without the sound: a copy that never heard the file plays a sketch. */
export const keepSong = (r: NextResponse, a?: Artist, t?: Track) => { if (storage() === 'postgres' || !a || !t) return; const { id, name, city, genre, followers, listeners, handle, email, keyHash, lang } = a, { title, mood, split, sure, isrc } = t; r.cookies.set('ww_song', Buffer.from(JSON.stringify({ a: { id, name, city, genre, followers, listeners, handle, email, keyHash, lang }, t: { id: t.id, title, mood, split, sure, isrc } })).toString('base64url'), cookieOpts); };
function readSongCard(v?: string) {
  try {
    const { a, t } = JSON.parse(Buffer.from(v ?? '', 'base64url').toString()), id = text(a.id, 20), split = (t.split as Part[]).slice(0, 9).map(p => ({ name: text(p.name, 40), role: ROLES.includes(p.role) ? p.role : ROLES[3], pct: int(p.pct, 0, 100), ok: !!p.ok })), isrc = text(t.isrc, 12);
    if (!id || split.reduce((x, p) => x + p.pct, 0) !== 100) return undefined;
    return { a: { id, name: text(a.name, 40), city: text(a.city, 40), genre: text(a.genre, 30), followers: int(a.followers, 0, 1e9), listeners: int(a.listeners, 0, 1e9), handle: text(a.handle, 60) || undefined, email: text(a.email, 120) || undefined, keyHash: text(a.keyHash, 64), lang: text(a.lang, 2) }, t: { id: text(t.id, 12), title: text(t.title, 60), mood: text(t.mood, 70), by: id, split, ...(Array.isArray(t.sure) ? { sure: t.sure.slice(0, 3).map((x: unknown) => text(x, 20)) } : {}), ...(isrc ? { isrc } : {}) } };
  } catch { return undefined; }
}
/** The signed-in artist, the same way with a cookie of its own. */
export async function myArtist(s: State) {
  const jar = await cookies(), [id, key] = (jar.get('ww_artist')?.value ?? '').split('~'); let a = s.artists.get(id ?? '');
  if (!a && key && storage() !== 'postgres') { const x = readSongCard(jar.get('ww_song')?.value); if (x?.a.id === id && x.a.keyHash === sha(key)) { if (!s.tracks.has(x.t.id)) await write('track', { t: x.t }); a = (await write('artist', { a: x.a })).artists.get(id); } }
  return a?.keyHash && key && !a.left && a.keyHash === sha(key) ? a : undefined;
}
/** The end of the link where a co-writer says yes. It stops working when the artist leaves or the share changes. */
export const splitSig = (s: State, t: Track, i: number) => sha(`${s.artists.get(t.by)?.keyHash ?? 'sample'}:${t.id}:${i}:${t.split[i]?.name}:${t.split[i]?.pct}`).slice(0, 10);
export function newArtistId(s: State, name: string) { const b = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'artist'; let id = b; for (let i = 2; s.artists.has(id); i++) id = b + i; return id; }
export const hashPin = (pin: string) => sha('hq:' + pin);
/** The team PIN: from the environment, or the one the team chose in Settings. Without one, the CRM is open and shows no private data. */
export const pinHash = (s: State) => (process.env.HQ_PIN ? hashPin(process.env.HQ_PIN) : (s.conf.pin as string | undefined) || '');
export async function isTeam(s: State) { const h = pinHash(s); return !h || (await cookies()).get('ww_hq')?.value === h; }
export async function where() {
  const h = await headers(), cc = (h.get('x-vercel-ip-country') ?? '').toUpperCase();
  return { cc: COUNTRIES[cc] ? cc : 'RO', known: !!COUNTRIES[cc], lang: pickLang(h.get('accept-language')), bot: /bot|crawl|spider|preview|externalhit|whatsapp|telegram|slack|discord|curl|python|node/i.test(h.get('user-agent') ?? '') };
}
const hits = new Map<string, number[]>();
/** Calls per minute from one address. A whole venue can share one address, so the general limit is high and the PIN has its own. */
export async function tooFast(max = 300, kind = '') {
  const ip = kind + ((await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'local'), now = Date.now(), a = (hits.get(ip) ?? []).filter(t => now - t < 60e3);
  a.push(now); hits.set(ip, a); if (hits.size > 5000) hits.clear(); return a.length > max;
}
export const text = (v: unknown, max: number) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
export const int = (v: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(Number(v) || 0)));
/** Language: the link's own choice, then the visitor's choice, then the phone's language. */
export async function langFor(forced?: string) { return pickLang((await headers()).get('accept-language'), forced || (await cookies()).get('ww_lang')?.value); }
