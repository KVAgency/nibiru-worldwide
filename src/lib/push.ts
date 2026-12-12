// The server side of notifications. The keys are made once, on the first use, and stay in the ledger. No outside account is needed.
import { generateVAPIDKeys, sendNotification, type PushSubscription } from 'web-push';
import { eventById, levelFor } from './brand.ts';
import { inEurope, langOf, type Lang } from './geo.ts';
import { lineIn, hookOf } from './lines.ts';
import { tickets } from './app-words.ts';
import { fill } from './flows.ts';
import { eur, share } from './i18n.ts';
import { news } from './news.ts';
import { send } from './mail.ts';
import type { Rec } from './recs.ts';
import { sync, write, type Sale, type Sub } from './store.ts';
import type { Creator } from './seed.ts';

type Note = { title: string; body: string; url: string; tag?: string };
export async function vapid() { let s = await sync(); if (!s.conf.vapid) { const k = generateVAPIDKeys(); s = await write('conf', { vapid: { pub: k.publicKey, key: k.privateKey } }); } return s.conf.vapid as { pub: string; key: string }; }
/** Sends to every phone the rule picks. A phone that is gone leaves the list. */
export async function notify(who: (x: Sub) => boolean, note: (x: Sub, c?: Creator) => Note | null) {
  const s = await sync(), list = [...s.subs.values()].filter(who); if (!list.length) return 0; const k = await vapid(), opt = { TTL: 3600, urgency: 'high' as const, vapidDetails: { subject: process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://example.com', publicKey: k.pub, privateKey: k.key } }; let n = 0;
  await Promise.all(list.map(async x => { const m = note(x, x.code ? s.creators.get(x.code) : undefined); if (!m) return; try { await sendNotification(x.sub as PushSubscription, JSON.stringify(m), opt); n++; } catch (e1) { const code = (e1 as { statusCode?: number }).statusCode; if (code === 404 || code === 410) await write('unsub', { id: x.id }); } })); return n;
}
export const langOfCreator = (c?: Creator): Lang => (c?.lang as Lang) ?? (c ? langOf(c.cc) : 'en');
export async function soldNote(id: string) {
  const s = await sync(), x: Sale | undefined = [...s.sales].reverse().find(y => y.id === id), c = x && s.creators.get(x.code); if (!x || !c || x.self) return; const lang = langOfCreator(c), lv = levelFor(c.tickets), up = lv.n > levelFor(c.tickets - x.qty).n, url = c.demo ? `/app?as=${c.code}` : '/app';
  await notify(y => y.code === c.code, () => { const m = fill('sale', lang, { qty: String(x.qty), event: eventById(x.ev).name, eur: eur(x.paid ?? 0, lang), name: c.name }); return { title: m.subject, body: m.body, url, tag: x.id }; });
  if (up) { await notify(y => y.code === c.code, () => { const m = fill('level', lang, { level: lv.name, pct: share(lv.pct, lang).slice(0, -1), name: c.name }); return { title: m.subject, body: m.body, url, tag: 'level' }; }); await notify(y => !!y.team, () => ({ title: `${c.name} is now ${lv.name}`, body: `${c.sold} tickets sold.`, url: `/hq/creators?creator=${c.code}` })); }
}
/** One idea, everybody in their own language: the creators the AI picked, and the one who had it. */
export async function recNote(r: Omit<Rec, 'at'>, origin: string) {
  const s = await sync(), h = hookOf(r.format), own = s.lines.get(r.video), app = `${origin}/app`, words = (c: Creator) => { const l = langOfCreator(c), hook = lineIn(l, h, own).hook; return { l, hook, v: { name: c.name, hook, owner: r.name, tickets: tickets(l, r.sold), app } }; };
  await notify(x => !!x.code && r.codes.includes(x.code), (_, c) => { if (!c) return null; const w = words(c); return { title: fill('idea', w.l, w.v).subject, body: w.hook, url: c.demo ? `/app?as=${c.code}` : '/app', tag: 'idea' }; });
  for (const code of r.codes) { const c = s.creators.get(code); if (c && !c.demo && c.email) { const w = words(c); await send(c.email, 'idea', w.l, w.v, c.code); } }
  const o = s.creators.get(r.code); if (!o) return; const l = langOfCreator(o), v = { name: o.name, hook: r.hook, n: String(r.codes.length), m: String(new Set(r.codes.map(k => s.creators.get(k)?.cc)).size), app }, m = fill('won', l, v);
  await notify(x => x.code === o.code, () => ({ title: m.subject, body: m.body.split('\n\n')[1].replace(/\s*[^.!?]*\{?https?:.*$/, ''), url: o.demo ? `/app?as=${o.code}` : '/app', tag: 'won' })); if (!o.demo && o.email) await send(o.email, 'won', l, v, o.code);
}
export const inScope = (c: Creator, scope: string) => scope === 'World' || (scope === 'Europe' ? inEurope(c.cc) : c.cc === scope);
export async function dropNote(d: { ev: string; scope: string; title: string; text: string; kind?: string; words?: Record<string, [string, string]> }, origin: string) {
  const s = await sync(), ev = eventById(d.ev), say = (l: Lang) => { if (d.words?.[l]) return { title: d.words[l][0], body: d.words[l][1] }; const w = d.kind ? news(d.kind as 'artist', l, ev.name) : null; return { title: w && d.title === news(d.kind as 'artist', 'en', ev.name).title ? w.title : d.title, body: w?.text ?? d.text }; };
  const n = await notify(x => { const c = x.code ? s.creators.get(x.code) : undefined; return !!c && inScope(c, d.scope); }, (x, c) => ({ ...say(langOfCreator(c)), url: c?.demo ? `/app?as=${c.code}` : '/app', tag: 'drop' }));
  for (const c of [...s.creators.values()].filter(c => !c.demo && c.email && c.status === 'approved' && inScope(c, d.scope)).slice(0, 200)) await send(c.email!, 'news', langOfCreator(c), { title: say(langOfCreator(c)).title, app: `${origin}/app`, name: c.name }, c.code); return n;
}
