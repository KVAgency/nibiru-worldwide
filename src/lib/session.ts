import { cookies, headers } from 'next/headers';
import { sha, type State } from './store.ts';
import type { Track } from './label.ts';
import { COUNTRIES, pickLang } from './geo.ts';

export const MONTH = 30 * 24 * 3600;
export const cookieOpts = { httpOnly: true, sameSite: 'lax' as const, secure: !!process.env.VERCEL, path: '/', maxAge: MONTH };
/** The signed-in creator: the cookie holds code~key, the ledger holds only the hash of the key. */
export async function me(s: State) {
  const [code, key] = ((await cookies()).get('ww_me')?.value ?? '').split('~'); const c = s.creators.get(code ?? '');
  return c?.keyHash && key && c.keyHash === sha(key) ? c : undefined;
}
/** The signed-in artist, the same way with a cookie of its own. */
export async function myArtist(s: State) { const [id, key] = ((await cookies()).get('ww_artist')?.value ?? '').split('~'), a = s.artists.get(id ?? ''); return a?.keyHash && key && !a.left && a.keyHash === sha(key) ? a : undefined; }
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
