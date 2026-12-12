// One winning video, 17 languages, three first lines: 51 ads. Bad ones stop by themselves, good ones get their money.
import { AD, eventById } from './brand.ts';
import { COUNTRIES } from './geo.ts';
import { AD_CC, AD_LANGS, HOOKS, adText, hookOf, type AdLang, type Hook } from './ads.ts';
import { convOf } from './market.ts';
import { hash, normal, rng } from './rand.ts';
import type { Media } from './media.ts';

export type Ad = { id: string; video: string; code: string; name: string; ev: string; format: string; hook: string; media: Media; lines?: Record<string, Record<string, string>>; langs: AdLang[]; hooks: Hook[]; perDay: number; target: number; at: number; secs: number; stopped?: number };
export type Cell = { lang: AdLang; hook: Hook; spend: number; seen: number; clicks: number; tickets: number; cpt: number | null; state: 'testing' | 'scaled' | 'stopped' };
const DAYS = 7, TEST = 2.2, CPM = 4, BASE = 21;                     // assumptions for the sample run: €4 per 1,000 views, about €21 of ads per ticket
export function adNow(a: Ad, now: number) {
  const day = Math.min(DAYS, Math.max(0, ((Math.min(now, a.stopped ?? now) - a.at) / (a.secs * 1000)) * DAYS)), raw = a.langs.flatMap(lang => a.hooks.map(hook => {
    const r = rng(hash(a.id + lang + hook)), fit = Math.sqrt(convOf(AD_CC[lang] in COUNTRIES ? AD_CC[lang] : 'PL', { trip: 'Getting there', price: 'What it costs', pov: 'Crowd POV' }[hook]) / 0.029);
    return { lang, hook, true: BASE / (fit * Math.exp(normal(r) * 0.42) * (hookOf(a.format) === hook ? 1.18 : 0.96)), ctr: 0.009 + r() * 0.009 };
  })), even = a.perDay / raw.length, keep = raw.filter(x => x.true <= a.target), w = (x: (typeof raw)[number]) => 1 / (x.true * x.true), sum = keep.reduce((t, x) => t + w(x), 0) || 1;
  const cells: Cell[] = raw.map(x => {
    const good = x.true <= a.target, d1 = Math.min(day, TEST), d2 = Math.max(0, day - TEST), spend = even * d1 + (good ? (a.perDay * d2 * w(x)) / sum : 0), seen = (spend / CPM) * 1000, tickets = Math.floor(spend / x.true);
    return { lang: x.lang, hook: x.hook, spend, seen: Math.round(seen), clicks: Math.round(seen * x.ctr), tickets, cpt: tickets ? spend / tickets : null, state: day < TEST ? 'testing' : good ? 'scaled' : 'stopped' };
  });
  const t = cells.reduce((p, c) => ({ spend: p.spend + c.spend, seen: p.seen + c.seen, clicks: p.clicks + c.clicks, tickets: p.tickets + c.tickets }), { spend: 0, seen: 0, clicks: 0, tickets: 0 }), eur = t.tickets * eventById(a.ev).eur;
  return { day, done: day >= DAYS || !!a.stopped, cells, ...t, eur, creator: AD.fee + (eur * AD.pct) / 100, cpt: t.tickets ? t.spend / t.tickets : null };
}
export function adRows(a: Ad, origin: string) { return a.langs.flatMap(lang => a.hooks.map(hook => { const x = adText(lang, hook, a.lines), n = `${a.id}-${lang}-${hook}`; return { name: `NW_${a.ev}_${lang.toUpperCase()}_${hook}_${a.code}`, lang, country: AD_CC[lang], hook: x.hook, button: x.cta, label: x.tag, file: `${n}.mp4`, link: `${origin}/c/${a.code}?ev=${a.ev}&utm_source=paid&utm_medium=paid-social&utm_campaign=${a.ev}-winners&utm_content=${n}&lang=${lang}`, day: Math.round((a.perDay / (a.langs.length * a.hooks.length)) * 100) / 100 }; })); }
export const ALL_LANGS = [...AD_LANGS], ALL_HOOKS = [...HOOKS];

