// One append-only ledger. Every visit, click, sale and payout is a line in it, and every number on screen is
// computed from those lines. The demo world sits next to it and can be switched off.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';
import { CITIES, COUNTRIES, inEurope } from './geo.ts';
import { CITY_GOAL, FORMATS, IDEA, INVITE, PAGE, STAR, bonusOf, commission, eventById, eventFor, levelFor, runsOf, type World } from './brand.ts';
import { IDEAS, MISSIONS, type Mission } from './content.ts';
import { photo } from './media.ts';
import { news } from './news.ts';
import { seedCreators, SOURCES, T0, ascii, type Creator } from './seed.ts';
import { convOf } from './market.ts';
import { PROVE, fitScore, review } from './score.ts';
import { rng, hash, normal } from './rand.ts';
import { seedLeads, videos } from './hq.ts';
import { recNow, recOf, whoFits, type Rec } from './recs.ts';
import { match, type Collab } from './collab.ts';
import { applyLabel, seedLabel, songOf } from './label.ts';
import { GAPS, type Lead } from './outreach.ts';
import type { Stage } from './names.ts';
import type { Judged } from './filter.ts';

export type Row = { id: number; type: string; data: Record<string, any>; at: number };
export type Sale = { id: string; code: string; link?: string; ev: string; qty: number; eur: number; cc: string; city: string; via: string; at: number; demo: boolean; self?: boolean; paid?: number; song?: string; idea?: string; ideaEur?: number };
export type Link = { slug: string; code: string; to: string; platform: string; format: string; title: string; clicks: number; tickets: number; eur: number; at: number; demo?: boolean; from?: string; path: string };
export type Post = { id: string; code: string; url: string; platform: string; title: string; thumb?: string; views: number; live: boolean; link?: string; song?: string; status: 'counting' | 'paid'; pay: number; at: number; /** Why the team refused it. */ off?: string };
export type Drop = { id: string; ev: string; kind?: string; words?: Record<string, [string, string]>; title: string; text: string; scope: string; at: number; secs: number; people: number; wave: number[]; curve: { posts: number[]; views: number[]; tickets: number[] }; cities: number; towns: number };
export type Moment = { kind: 'join' | 'level' | 'post' | 'drop' | 'flag'; text: string; at: number; code?: string; city?: number; demo: boolean };
export type Mail = { id: string; to: string; code?: string; flow: string; subject: string; body: string; status: 'waiting' | 'sent' | 'failed' | 'app'; why?: string; at: number };
export type Sub = { id: string; code?: string; team?: boolean; sub: object; at: number };

type Log = { kind: 'postgres' | 'file' | 'memory'; add: (type: string, data: object) => Promise<void>; since: (id: number) => Promise<Row[]>; scrub: (code: string) => Promise<void> };
const GONE = { name: 'Former creator', email: null, handle: null, keyHash: null };
function makeLog(): Log {
  const url = process.env.MEMORY ? undefined : process.env.DATABASE_URL ?? process.env.POSTGRES_URL;      // MEMORY=1 keeps a test run away from the database
  if (url) {
    const pool = new Pool({ connectionString: url, max: 3 });
    const ready = pool.query('create table if not exists ledger (id bigserial primary key, type text not null, data jsonb not null, at timestamptz not null default now())');
    return {
      kind: 'postgres',
      add: async (t, d) => { await ready; await pool.query('insert into ledger(type, data) values ($1, $2)', [t, JSON.stringify(d)]); },
      scrub: async code => { await ready; await pool.query(`update ledger set data = jsonb_set(data, '{c}', (data->'c') || $2::jsonb) where type = 'join' and data->'c'->>'code' = $1`, [code, JSON.stringify(GONE)]); await pool.query(`delete from ledger where type = 'mail' and data->>'code' = $1`, [code]); },
      since: async id => { await ready; const q = await pool.query('select id, type, data, at from ledger where id > $1 order by id limit 20000', [Math.max(0, id - 50)]); return q.rows.map(r => ({ id: +r.id, type: r.type, data: r.data, at: +new Date(r.at) })); },
    };
  }
  const rows: Row[] = [], disk = !process.env.VERCEL && !process.env.MEMORY, file = path.join(process.cwd(), '.data', 'ledger.jsonl');
  if (disk && fs.existsSync(file)) for (const l of fs.readFileSync(file, 'utf8').split('\n')) if (l) rows.push(JSON.parse(l));
  return {
    kind: disk ? 'file' : 'memory',
    add: async (type, data) => { const r = { id: (rows.at(-1)?.id ?? 0) + 1, type, data, at: Date.now() }; rows.push(r); if (disk) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.appendFileSync(file, JSON.stringify(r) + '\n'); } },
    since: async id => rows.filter(r => r.id > id),
    scrub: async code => { for (const r of rows) if (r.type === 'join' && r.data.c?.code === code) Object.assign(r.data.c, GONE); for (let i = rows.length - 1; i >= 0; i--) if (rows[i].type === 'mail' && rows[i].data.code === code) rows.splice(i, 1); if (disk) fs.writeFileSync(file, rows.map(r => JSON.stringify(r)).join('\n') + '\n'); },
  };
}

export function fresh() {
  const list = seedCreators(), creators = new Map(list.map(c => [c.code, c])), total = list.reduce((a, c) => a + c.tickets, 0);
  const star = (slug: string, path: string, platform: string, format: string, title: string, clicks: number, tickets: number): [string, Link] => [slug, { slug, path, code: STAR, to: 'bp27', platform, format, title, clicks, tickets, eur: tickets * 125, at: T0 - 9 * 864e5, demo: true }];
  const s = {
    creators, links: new Map<string, Link>([
      star('selly-trip', 'bucharest-to-the-beach', 'TikTok', 'Getting there', 'Bucharest to the beach in three hours', 4450, 178), star('selly-bio', 'bio', 'Bio', 'Getting there', 'Link in my bio', 1740, 42),
      star('selly-friends', 'who-is-coming', 'Story', 'With friends', 'Who is coming with me?', 2100, 42), star('selly-pov', 'first-bass', 'YouTube', 'Crowd POV', 'POV: first bass on the beach', 3000, 36),
      ['selly-song', { slug: 'selly-song', path: 'seara-asta', code: STAR, to: 'song:seara', platform: 'TikTok', format: 'Crowd POV', title: 'Seara asta', clicks: 1140, tickets: 0, eur: 0, at: T0 - 5 * 864e5, demo: true } as Link],
    ]), sales: [] as Sale[], posts: [] as Post[], drops: [] as Drop[], moments: [] as Moment[],
    done: new Map<string, Set<string>>(), missions: [...MISSIONS] as Mission[], rejected: new Set<string>(), visits: {} as Record<string, { visits: number; starts: number }>,
    sims: [] as { from: number; to: number; next: number }[], base: T0, real: [] as Row[], seeded: total,
    leads: new Map<string, Lead>(seedLeads(list).map(l => [l.id, l])), recs: [] as Rec[], payouts: new Map<string, { paid: number; ok: boolean }>(),
    notes: [] as { code: string; text: string; at: number }[], mails: [] as Mail[], subs: new Map<string, Sub>(), judged: new Map<string, Judged>(), refused: [] as Post[], conf: {} as Record<string, any>,
    ...seedLabel(T0), nudges: new Map<string, number>(), night: null as null | { at: number; youtube: number; songs: number; climb: string[]; stop: string[]; wrote: number }, ideas: [...IDEAS], lines: new Map<string, Record<string, Record<string, string>>>(), collabs: [] as Collab[], ai: { day: '', n: 0 },
  };
  // Three ideas already went out: one from the star, one for the star, one that other creators are filming.
  { const all = videos(s as State), won = all.filter(v => v.grade === 'winner' && v.code !== STAR && v.ev === 'bp27').sort((x, y) => y.gain - x.gain), trip = all.find(v => v.id === 'k-selly-trip'), other = won.find(v => v.format !== 'Getting there') ?? won[0];
    ([[trip, 'i1', 6, 5], [won.find(v => v !== other), 'i2', 4, 4], [other, 'i3', 0.25, 0.2]] as const).forEach(([v, id, ago, days]) => { if (v) s.recs.push({ ...recOf(id, v, [...(id === 'i3' ? [STAR] : []), ...whoFits(s as State, v, 48).map(x => x.code).filter(x => x !== STAR)].slice(0, 48), days * 86400), at: T0 - ago * 864e5 }); }); }
  { const song = { id: 'tren', step: 3 }; s.collabs.push({ id: 'c1', song: song.id, plan: 'duet', eur: 60, at: T0 - 6 * 864e5, secs: 3 * 86400, asked: match(list, song, 14).list.map(x => x.code), said: {} }); }
  // The star is the creator the team opens first: three friends brought in, two finished missions, four posts.
  const mates = list.filter(c => c.cc === 'RO' && c.code !== STAR && !c.by), near = [mates.find(c => c.sold >= 9), mates.find(c => c.sold >= 4 && c.sold < 9), mates.find(c => c.sold === 3)]; near.forEach(c => { if (c) { c.by = STAR; c.inviteDone = c.sold >= INVITE.after; } });
  s.done.set(STAR, new Set(['first', 'avatar']));
  ([['selly-trip', 'TikTok', 'Bucharest to the beach in three hours', 'promenade', 1240000, 0, 8], ['selly-friends', 'Instagram', 'Who is coming with me?', 'people', 610000, 0, 6], ['selly-song', 'TikTok', 'The song everybody will know by July', 'night', 96000, 29, 4], ['selly-pov', 'YouTube', 'First bass on the sand', 'crowd', 1100000, 0, 2]] as const).forEach(([link, platform, title, pic, views, pay, ago], i) => s.posts.push({ id: 'lp' + i, code: STAR, url: '', platform, title, thumb: photo(pic, true), views, live: true, link: link || undefined, song: pay ? 'seara' : undefined, status: pay ? 'paid' : 'counting', pay, at: T0 - ago * 864e5 }));
  { const w = news('artist', 'en', eventById('bp27').name); s.drops.push(makeDrop(s as State, { id: 0, type: 'drop', at: T0 - 3 * 36e5, data: { id: 'first', ev: 'bp27', kind: 'artist', title: w.title, text: w.text, scope: 'Europe', secs: 60 } })); }
  return s;
}
export type State = ReturnType<typeof fresh>;
const SHAPE = 33;                                                      // raise it when the state gets a new part: a running server then rebuilds itself from the ledger
type G = { shape: number; log: Log; s: State; last: number; seen: Set<number>; synced: number; busy: Promise<void> | null };
const g = globalThis as unknown as { __ww?: G };
const box = () => (g.__ww?.shape === SHAPE ? g.__ww : (g.__ww = { shape: SHAPE, log: makeLog(), s: fresh(), last: 0, seen: new Set(), synced: 0, busy: null }));
export const storage = () => box().log.kind;

function levelUp(s: State, c: Creator, was: number, at: number, demo: boolean) {
  const l = levelFor(c.tickets);
  if (l.n > levelFor(was).n) s.moments.push({ kind: 'level', text: `${c.name} is now ${l.name}`, at, code: c.code, city: c.city, demo });
}
export function addSale(s: State, x: Sale) {
  const c = s.creators.get(x.code); s.sales.push(x); if (!c) return;
  if (x.self) { s.moments.push({ kind: 'flag', text: `${c.name} bought with their own link. Not counted.`, at: x.at, code: c.code, city: c.city, demo: x.demo }); return; }
  const was = c.tickets; x.paid = commission(was, x.qty, x.eur / x.qty); c.earned += x.paid; c.earned += bonusOf(c.followers, c.sold + x.qty) - bonusOf(c.followers, c.sold); c.tickets += x.qty; c.sold += x.qty; c.eur += x.eur; if (c.status === 'check' && c.sold >= PROVE.tickets) c.status = 'approved'; levelUp(s, c, was, x.at, x.demo);
  const l = x.link ? s.links.get(x.link) : undefined; if (l) { l.tickets += x.qty; l.eur += x.eur; if (l.to.startsWith('song:')) x.song = l.to.slice(5); }      // a ticket from a song link counts for the song
  const idea = l?.from ? s.recs.find(r => r.id === l.from) : undefined, o = idea && idea.code !== x.code ? s.creators.get(idea.code) : undefined;
  if (o && !o.left) { x.idea = o.code; x.ideaEur = Math.round(x.eur * IDEA.pct) / 100; o.earned += x.ideaEur; }      // the creator who had the idea
  const by = c.by ? s.creators.get(c.by) : undefined;
  if (by && !c.inviteDone && c.sold >= INVITE.after) { c.inviteDone = true; const w = by.tickets; by.tickets += INVITE.tickets; by.earned += INVITE.eur; levelUp(s, by, w, x.at, x.demo); }
}
const seat = (s: State, src: string) => (s.visits[src] ??= { visits: 0, starts: 0 });

/** One campaign, sent to everyone in the same minute. A day of reactions is played back in `secs` seconds. */
function makeDrop(s: State, r: Row): Drop {
  const d = r.data, secs = d.secs ?? 60, N = 60, wave = CITIES.map(() => -1), zero = () => Array<number>(N).fill(0), curve = { posts: zero(), views: zero(), tickets: zero() };
  let people = 0; const towns = new Set<number>();
  for (const c of s.creators.values()) {
    if (!c.demo || c.status !== 'approved' || (d.scope === 'Europe' && !inEurope(c.cc)) || (d.scope.length === 2 && c.cc !== d.scope)) continue;
    people++; towns.add(c.city); const q = rng(hash(d.id + c.code)); if (q() > 0.63) continue;                                  // assumption: 63% post within a day
    const h = Math.min(23.6, Math.exp(Math.log(4.6) + normal(q) * 0.85)), at = (h / 24) * secs * 1000;       // assumption: half of them within 5 hours
    if (wave[c.city] < 0 || at < wave[c.city]) wave[c.city] = Math.round(at);
    const i = Math.min(N - 1, Math.floor((h / 24) * N)), v = c.median * (0.5 + q()); curve.posts[i]++; curve.views[i] += v; curve.tickets[i] += v / 9000;
  }
  for (const k of ['posts', 'views', 'tickets'] as const) { for (let i = 1; i < N; i++) curve[k][i] += curve[k][i - 1]; curve[k] = curve[k].map(Math.round); }
  return { id: d.id, ev: d.ev, kind: d.kind, words: d.words, title: d.title, text: d.text, scope: d.scope, at: r.at, secs, people, wave, curve, cities: wave.filter(x => x >= 0).length, towns: towns.size };
}
export function dropNow(d: Drop, now: number) {
  const p = Math.min(1, Math.max(0, (now - d.at) / (d.secs * 1000))), i = Math.floor(p * 60) - 1, at = (a: number[]) => (i < 0 ? 0 : a[i]);
  return { hours: p * 24, done: p >= 1, posts: at(d.curve.posts), views: at(d.curve.views), tickets: at(d.curve.tickets), cities: d.wave.filter(w => w >= 0 && w <= now - d.at).length };
}

export function apply(s: State, r: Row): State {
  const d = r.data, at = r.at;
  if (r.type === 'reset') { const n = fresh(); n.base = s.base; n.conf = s.conf; n.subs = s.subs; for (const x of s.sales) if (x.demo) addSale(n, x); n.moments = []; return n; }
  s.real.push(r); if (s.real.length > 400) s.real.shift();
  const say = (kind: Moment['kind'], text: string, c?: Creator) => s.moments.push({ kind, text, at, code: c?.code, city: c?.city, demo: false });
  switch (r.type) {
    case 'visit': seat(s, d.src).visits++; break;
    case 'start': seat(s, d.src).starts++; break;
    case 'join': {
      const c: Creator = { ...d.c, joined: at, tickets: 0, sold: 0, eur: 0, earned: 0, clicks: 0, posts: 0, views: 0, missions: 0, seeded: 0, demo: false }; c.slug ||= newSlug(s, c.name, c.city);
      const lead = (d.lead && s.leads.get(d.lead)) || (c.handle ? [...s.leads.values()].find(l => l.handle.toLowerCase() === c.handle!.toLowerCase() && l.platform === c.platform) : undefined); if (lead) { lead.code = c.code; lead.due = undefined; }
      s.creators.set(c.code, c); say('join', `${c.name} joined from ${CITIES[c.city].name}`, c); break;
    }
    case 'link': s.links.set(d.slug, { ...(d as Link), path: d.path || newPath(s, d.code, d.title ?? ''), clicks: 0, tickets: 0, eur: 0, at }); break;
    case 'click': { const l = d.slug ? s.links.get(d.slug) : undefined; if (l) l.clicks++; const c = s.creators.get(d.code); if (c) c.clicks++; break; }
    case 'sale': addSale(s, { ...(d as Sale), at, demo: false }); break;
    case 'post': { const c = s.creators.get(d.code); s.posts.push({ ...(d as Post), status: 'counting', pay: 0, at }); if (c) { c.posts++; c.views += d.views ?? 0; say('post', `${c.name} posted on ${d.platform}`, c); } break; }
    case 'views': { const p = s.posts.find(x => x.id === d.id), c = p && s.creators.get(p.code); if (p && c) { c.views += d.views - p.views; p.views = d.views; if (p.song && c.status === 'check' && p.views >= PROVE.views) c.status = 'approved'; } break; }
    case 'pay': { const p = s.posts.find(x => x.id === d.id), c = p && s.creators.get(p.code); if (p && c && p.status === 'counting') { p.status = 'paid'; p.pay = d.eur ?? 0; c.earned += p.pay; } break; }
    case 'mission': {
      const c = s.creators.get(d.code), m = s.missions.find(x => x.id === d.id); if (!c || !m) break;
      const set = s.done.get(c.code) ?? new Set<string>(); if (set.has(m.id)) break; set.add(m.id); s.done.set(c.code, set);
      const was = c.tickets; c.missions++; c.tickets += m.tickets; c.earned += m.eur; levelUp(s, c, was, at, false); break;
    }
    case 'idea': { const m = s.ideas.find(x => x.id === d.id); if (!m) break; if (d.ok) { if (!s.missions.some(x => x.id === m.id)) s.missions.unshift({ ...m, title: d.title || m.title }); } else s.rejected.add(m.id); break; }
    case 'ideas': s.ideas.push(...(d.list as typeof s.ideas)); break;
    case 'lines': s.lines.set(d.id, d.lines); break;
    case 'ai': { const day = new Date(at).toISOString().slice(0, 10); if (s.ai.day !== day) s.ai = { day, n: 0 }; s.ai.n++; break; }
    case 'collab': { s.collabs.push({ ...(d as Collab), at, said: {} }); say('drop', `${songOf(s, d.song)?.artist ?? 'An artist'} asked ${d.asked.length} creators`); break; }
    case 'collabsay': { const x = s.collabs.find(y => y.id === d.id); if (x) x.said[d.code] = d.yes ? 'yes' : 'no'; break; }
    case 'leave': { const c = s.creators.get(d.code); if (!c) break; Object.assign(c, { name: 'Former creator', left: true, status: 'paused', email: undefined, handle: undefined, keyHash: undefined }); s.mails = s.mails.filter(m => m.code !== c.code); s.moments = s.moments.filter(m => m.code !== c.code); for (const [id, x] of s.subs) if (x.code === c.code) s.subs.delete(id); break; }
    case 'nudge': s.nudges.set(d.code, at); break;
    case 'night': s.night = { ...(d as any), at }; break;
    case 'status': { const c = s.creators.get(d.code); if (c) c.status = d.status; break; }
    case 'agree': { const c = s.creators.get(d.code); if (c) { c.rules = at; c.reuse = !!d.reuse; } break; }
    case 'fee': { const c = s.creators.get(d.code); if (c) { c.earned += d.eur - (c.fee ?? 0); c.fee = d.eur; } break; }
    case 'judge': {                                                        // a no takes the video out of every number, a later yes puts it back
      s.judged.set(d.id, { ok: !!d.ok, why: d.ok ? undefined : d.why, at, v: d.v }); const from = d.ok ? s.refused : s.posts, i = from.findIndex(x => x.id === d.id); if (i < 0) break;
      const [p] = from.splice(i, 1), c = s.creators.get(p.code), k = d.ok ? 1 : -1; (d.ok ? s.posts : s.refused).push({ ...p, off: d.ok ? undefined : d.why }); if (c) { c.posts += k; c.views += k * p.views; } break;
    }
    case 'drop': { const x = makeDrop(s, r); s.drops.push(x); say('drop', `Campaign sent: ${x.title}`); break; }
    case 'leads': for (const l of d.list as Lead[]) if (!s.leads.has(l.id)) s.leads.set(l.id, { ...l, at }); break;
    case 'touch': { const l = s.leads.get(d.id); if (!l) break; l.touches.push({ at, how: d.how }); if (l.stage === 'found') l.stage = 'contacted'; const gap = GAPS[l.touches.length - 1]; l.due = l.stage === 'contacted' && gap ? at + gap * 864e5 : undefined; break; }
    case 'stage': { const l = s.leads.get(d.id); if (!l) break; l.stage = d.stage as Stage; l.due = d.stage === 'replied' ? at : undefined; break; }
    case 'leadnote': { const l = s.leads.get(d.id); if (l) l.note = d.text; break; }
    case 'recommend': s.recs.push({ ...(d as Rec), at }); say('drop', d.codes.length === 1 ? `${s.creators.get(d.codes[0])?.name ?? 'A creator'} films ${d.name}’s idea` : `${d.name}’s idea went to ${d.codes.length} creators`, s.creators.get(d.code)); break;
    case 'payout': for (const [code, eur] of (d.list ?? [[d.code, d.eur]]) as [string, number][]) { const x = s.payouts.get(code) ?? { paid: 0, ok: false }; if (d.status === 'paid') { x.paid += eur; x.ok = false; } else x.ok = d.status === 'approved'; s.payouts.set(code, x); } break;
    case 'note': s.notes.push({ code: d.code, text: d.text, at }); break;
    case 'mail': s.mails.push({ ...(d as Mail), at }); break;
    case 'mailed': { const m = s.mails.find(x => x.id === d.id); if (m) { m.status = d.status; m.why = d.why; } break; }
    case 'sub': s.subs.set(d.id, { ...(d as Sub), at }); break;
    case 'unsub': s.subs.delete(d.id); break;
    case 'conf': Object.assign(s.conf, d); break;
    default: applyLabel(s, r); break;
    case 'sim': if (d.on) s.sims.push({ from: at, to: at + 10 * 60e3, next: at }); else for (const w of s.sims) w.to = Math.min(w.to, at); break;
  }
  return s;
}

// Demo sales come from the clock, not from the database, so every server shows the same ones.
let urn: { ids: string[]; cum: number[]; sum: number; of: State | null } = { ids: [], cum: [], sum: 0, of: null };
function demoSale(s: State, at: number) {
  if (urn.of !== s) { urn = { ids: [], cum: [], sum: 0, of: s }; for (const c of s.creators.values()) if (c.demo && c.tickets > 0 && c.code !== STAR) { urn.sum += Math.sqrt(c.tickets); urn.ids.push(c.code); urn.cum.push(urn.sum); } }
  const r = rng(Math.floor(at / 1000)), x = r() * urn.sum; let lo = 0, hi = urn.cum.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (urn.cum[m] < x) lo = m + 1; else hi = m; }
  const c = s.creators.get(urn.ids[lo]); if (!c) return;
  const e = eventById(c.ev), k = r(), qty = k < 0.55 ? 1 : k < 0.88 ? 2 : k < 0.96 ? 3 : 4; c.clicks += Math.round(qty / convOf(c.cc, c.format));
  addSale(s, { id: 'd' + at, code: c.code, ev: e.id, qty, eur: qty * e.eur, cc: c.cc, city: CITIES[c.city].name, via: 'demo', at, demo: true });
}
const STEP = 360e3;                                                   // the sample world sells about 12 tickets an hour
export function tick(s: State, now: number) {
  for (; s.base + STEP <= now; s.base += STEP) if (rng(Math.floor(s.base / 1000) ^ 77)() < 0.75) demoSale(s, s.base + STEP);
  for (const w of s.sims) for (; w.next + 4000 <= Math.min(now, w.to); w.next += 4000) demoSale(s, w.next + 4000);
  if (s.sales.length > 12000) s.sales.splice(0, s.sales.length - 12000);
}
export async function sync(force = false): Promise<State> {
  const b = box(); if (b.busy) await b.busy;
  if (force || Date.now() - b.synced > 400) {
    b.busy = (async () => { for (const r of await b.log.since(b.last)) { if (b.seen.has(r.id)) continue; b.seen.add(r.id); b.last = Math.max(b.last, r.id); tick(b.s, r.at); b.s = apply(b.s, r); } b.synced = Date.now(); })();
    try { await b.busy; } finally { b.busy = null; }
  }
  tick(b.s, Date.now()); return b.s;
}
export const append = (type: string, data: object) => box().log.add(type, data);          // many lines in a row: call sync(true) after the last one
/** Deletes a person's name, email and username from the database itself, not only from the screen. */
export async function forget(code: string) { const b = box(); await b.log.add('leave', { code }); await b.log.scrub(code); return sync(true); }
export async function write(type: string, data: object) { await box().log.add(type, data); return sync(true); }

export const newId = (n = 6) => randomBytes(16).toString('base64url').replace(/[^a-zA-Z0-9]/g, '').slice(0, n).toLowerCase();
export const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const CYR: Record<string, string> = Object.fromEntries('а:a,б:b,в:v,г:g,д:d,е:e,ж:zh,з:z,и:i,й:y,к:k,л:l,м:m,н:n,о:o,п:p,р:r,с:s,т:t,у:u,ф:f,х:h,ц:ts,ч:ch,ш:sh,щ:sht,ъ:a,ь:y,ю:yu,я:ya'.split(',').map(x => x.split(':') as [string, string]));
export const latin = (s: string) => ascii([...s.toLowerCase()].map(ch => CYR[ch] ?? ch).join(''));
const RESERVED = new Set('app api artist artists buy c go how hq i join l review s split stage quiz invite admin login www'.split(' '));
const dash = (x: string, max: number) => { let b = ''; for (const w of latin(x).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)) { if (b && b.length + 1 + w.length > max) break; b = b ? `${b}-${w}` : w.slice(0, max); } return b; };
const free = (b: string, taken: (x: string) => boolean, next = '') => { if (!taken(b)) return b; if (next && !taken(`${b}-${next}`)) return `${b}-${next}`; for (let n = 2; ; n++) if (!taken(`${b}-${n}`)) return `${b}-${n}`; };
/** The address of a creator is the name: /selly. The second Selly gets the city behind it. */
export const newSlug = (s: State, name: string, city: number) => free(dash(name, 24) || 'creator', x => x.length < 2 || RESERVED.has(x) || [...s.creators.values()].some(c => c.slug === x), dash(CITIES[city].name, 16));
/** The address of a video is the creator and the title: /selly/bucharest-to-the-beach. */
export const newPath = (s: State, code: string, title: string) => free(dash(title, 26) || 'video', x => x === 'invite' || x in PAGE || [...s.links.values()].some(l => l.code === code && l.path === x));
export const linkAt = (s: State, code: string, path: string) => [...s.links.values()].find(l => l.code === code && l.path === path);
export const bySlug = (s: State, slug: string) => [...s.creators.values()].find(c => c.slug === slug && !c.left);
export function newCode(s: State, name: string) {
  const base = (latin(name).trim().replace(/ .*/, '').toUpperCase() || 'STAR').slice(0, 7), AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) { const r = randomBytes(2), c = `${base}-${AB[r[0] % 32]}${AB[r[1] % 32]}`; if (!s.creators.has(c)) return c; }
}
export function newCreator(s: State, f: { name: string; city: number; platform: string; niche: string; followers: number; median: number; perWeek: number; doors: string[]; src: string; by?: string; handle?: string; email?: string; lang?: string; ev?: string; runs?: World[] }) {
  const cc = CITIES[f.city].cc, p = { followers: f.followers, median: f.median, perWeek: f.perWeek }, fit = fitScore(p), key = randomBytes(18).toString('base64url');
  const c = { code: newCode(s, f.name), slug: newSlug(s, f.name, f.city), name: f.name, city: f.city, cc, platform: f.platform, niche: f.niche, runs: f.runs, doors: f.doors, format: FORMATS[0], ev: f.ev ?? eventFor(f.niche).id, followers: f.followers, median: f.median, fit: fit.total, status: review(p, fit.total), src: f.src, by: f.by && s.creators.has(f.by) ? f.by : undefined, keyHash: sha(key), perWeek: f.perWeek, handle: f.handle || undefined, email: f.email || undefined, lang: f.lang };
  return { c, key, fit };
}

/* ---------- what the screens read ---------- */
export type W = 'bp' | 'nb' | undefined;
export const inWorld = (ev: string, w: W) => !w || eventById(ev).world === w;
/** People by what they chose, money by the event that was sold. */
export const forWorld = (c: Creator, w: W) => !w || runsOf(c).includes(w);
const all = (s: State, real: boolean, w?: W) => [...s.creators.values()].filter(c => (!real || !c.demo) && inWorld(c.ev, w));
export function lineup(s: State, scope: { city?: number; cc?: string; eu?: boolean }, n = 40, real = false, w?: W, by: 'tickets' | 'views' = 'tickets') {
  return all(s, real, w).filter(c => c.status !== 'paused' && (scope.city === undefined || c.city === scope.city) && (!scope.cc || c.cc === scope.cc) && (!scope.eu || inEurope(c.cc)))
    .sort((a, b) => b[by] - a[by] || a.joined - b.joined).slice(0, n).map(c => ({ code: c.code, name: c.name, tickets: c.tickets, views: c.views, level: levelFor(c.tickets).n, city: CITIES[c.city].name, cc: c.cc, real: !c.demo }));
}
/** The last real people who joined, for the big screen. A paused or deleted creator disappears from it. */
export function newest(s: State, n = 8) {
  const cs = [...s.creators.values()]; return cs.filter(c => !c.demo && !c.left && c.status !== 'paused').sort((a, b) => b.joined - a.joined).slice(0, n).map(c => ({ code: c.code, name: c.name, city: c.city, level: levelFor(c.tickets).n, spot: cs.filter(x => x.city === c.city && x.joined <= c.joined).length }));
}
/** The place of a creator and how much is missing to pass the one before. */
export function rankOf(s: State, code: string, f: (c: Creator) => boolean, by: 'tickets' | 'views' = 'tickets') {
  const l = [...s.creators.values()].filter(f).sort((a, b) => b[by] - a[by] || a.joined - b.joined), i = l.findIndex(c => c.code === code); return { rank: i + 1, of: l.length, next: i > 0 ? { name: l[i - 1].name, gap: l[i - 1][by] - l[i][by] + 1 } : undefined };
}
export function totals(s: State, real: boolean, now: number, w?: W) {
  const cs = all(s, real, w), t = { tickets: 0, eur: 0, clicks: 0, views: 0, earned: 0, posts: 0 }, per = CITIES.map(() => 0);
  for (const c of cs) { t.tickets += c.sold; t.eur += c.eur; t.clicks += c.clicks; t.views += c.views; t.earned += c.earned; t.posts += c.posts; per[c.city]++; }
  if (real) { const x = s.sales.filter(y => !y.demo && !y.self && inWorld(y.ev, w)); t.tickets = x.reduce((a, y) => a + y.qty, 0); t.eur = x.reduce((a, y) => a + y.eur, 0); }
  else for (const d of s.drops) { if (!inWorld(d.ev, w)) continue; const n = dropNow(d, now); t.tickets += n.tickets; t.eur += n.tickets * eventById(d.ev).eur; t.views += n.views; t.posts += n.posts; }
  if (!real) for (const r of s.recs) { if (!inWorld(r.ev, w)) continue; const n = recNow(s, r, now).demo; t.tickets += n.tickets; t.eur += n.tickets * eventById(r.ev).eur; t.views += n.views; t.clicks += n.clicks; t.posts += n.posts; }
  return { ...t, creators: cs.length, cities: per.filter(Boolean).length, full: per.filter(x => x >= CITY_GOAL).length, countries: new Set(cs.map(c => c.cc)).size, per };
}
export function funnel(s: State, real: boolean) {
  const cs = all(s, real), ids = [...new Set([...SOURCES.map(x => x.id), ...Object.keys(s.visits), ...cs.map(c => c.src)])];
  return ids.map(k => {
    const def = SOURCES.find(x => x.id === k), mine = cs.filter(c => c.src === k), demo = mine.filter(c => c.demo).length;
    return { id: k, name: def?.name ?? ({ direct: 'Came directly', stage: 'QR code on the big screen' }[k] ?? k), where: def?.where ?? ({ direct: 'No link', stage: 'Stage' }[k] ?? 'Own link'), how: def?.how ?? '', visits: (s.visits[k]?.visits ?? 0) + (def && !real ? Math.round(demo / def.rate) : 0), joined: mine.length, posted: mine.filter(c => c.posts > 0).length, sold: mine.filter(c => c.sold > 0).length, tickets: mine.reduce((a, c) => a + c.sold, 0) };
  }).filter(x => x.visits || x.joined).sort((a, b) => b.joined - a.joined || b.visits - a.visits);
}
/** Buyers per 100 clicks, country by kind of video. The recommendations read this table. */
export function heat(s: State, real = false) {
  const m: Record<string, { clicks: number; sold: number }> = {}, by: Record<string, number> = {};
  for (const c of all(s, real)) { const x = (m[c.cc + '|' + c.format] ??= { clicks: 0, sold: 0 }); x.clicks += c.clicks; x.sold += c.sold; by[c.cc] = (by[c.cc] ?? 0) + c.sold; }
  return Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([cc]) => ({ cc, cells: FORMATS.map(f => { const x = m[cc + '|' + f]; return x && x.clicks > 150 ? Math.round((x.sold / x.clicks) * 1000) / 10 : null; }) }));
}
/** Views of a usual video, country by kind of video. */
export function watched(s: State, real = false) {
  const m: Record<string, { views: number; posts: number }> = {}, by: Record<string, number> = {};
  for (const c of all(s, real)) { const x = (m[c.cc + '|' + c.format] ??= { views: 0, posts: 0 }); x.views += c.views; x.posts += c.posts; by[c.cc] = (by[c.cc] ?? 0) + c.views; }
  return Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([cc]) => ({ cc, cells: FORMATS.map(f => { const x = m[cc + '|' + f]; return x && x.posts > 9 ? Math.round(x.views / x.posts) : null; }) }));
}
export type Move = { id: string; title: string; why: string; act: string; scope: string; ev: string; count: number };
export function moves(s: State, real = false): Move[] {
  const h = heat(s, real), per = CITIES.map(() => 0), cs = all(s, real), name = (cc: string) => COUNTRIES[cc].name, out: Move[] = []; for (const c of cs) per[c.city]++;
  const best = h.flatMap(r => { const ok = r.cells.filter((x): x is number => x !== null), avg = ok.reduce((a, x) => a + x, 0) / Math.max(1, ok.length); return r.cells.map((v, i) => ({ cc: r.cc, f: FORMATS[i], v: v ?? 0, avg })); }).sort((a, b) => b.v / b.avg - a.v / a.avg)[0];
  if (best) { const n = cs.filter(c => c.cc === best.cc && c.status === 'approved').length; out.push({ id: 'format', title: `Send the "${best.f}" idea to ${n} creators in ${name(best.cc)}`, why: `There it brings ${best.v} tickets per 100 clicks. The average there is ${best.avg.toFixed(1)}.`, act: 'Send it', scope: best.cc, ev: 'bp27', count: n }); }
  const quiet = cs.filter(c => c.posts === 0 && c.status === 'approved').length;
  if (quiet) out.push({ id: 'quiet', title: `Wake up ${quiet} creators who joined and never posted`, why: 'They have a link and no video yet. A ready idea in their language is the shortest step.', act: 'Send the idea', scope: 'World', ev: 'bp27', count: quiet });
  const gap = h.map(({ cc }) => { const open = CITIES.filter(c => c.cc === cc && per[c.i] < CITY_GOAL); return { cc, open, need: open.reduce((a, c) => a + CITY_GOAL - per[c.i], 0) }; }).filter(x => x.need).sort((a, b) => b.need - a.need)[0];
  if (gap) out.push({ id: 'gap', title: `Find ${gap.need} more creators in ${name(gap.cc)}`, why: `${gap.open.length} cities there have fewer than ${CITY_GOAL}: ${gap.open.slice(0, 3).map(c => c.name).join(', ')}.`, act: 'Open invites', scope: gap.cc, ev: 'bp27', count: gap.need });
  return out;
}
