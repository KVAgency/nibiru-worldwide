// What the programme brought and cost so far, counted from the ledger.
import { INVITE, LEVELS, levelFor } from './brand.ts';
import { adNow } from './adrun.ts';
import { COUNTRIES } from './geo.ts';
import { clipStats } from './hq.ts';
import { factsOf, moneyOf, rulesNow } from './label.ts';
import { COSTS, close, giftOf, type Costs, type Sums } from './plan.ts';
import { hash } from './rand.ts';
import { T0 } from './seed.ts';
import { inWorld, totals, type State, type W } from './store.ts';

export const costsNow = (s: Pick<State, 'conf'>): Costs => ({ ...COSTS, ...(s.conf.costs ?? {}) });
/** The same sheet, counted from what happened. */
export function sheetNow(s: State, real: boolean, now: number, w?: W): Sums {
  const c = costsNow(s), t = totals(s, real, now, w), cs = [...s.creators.values()].filter(x => (!real || !x.demo) && inWorld(x.ev, w)), in_ = new Set(cs.map(x => x.code)), months = Math.max(0.1, (now - (T0 - (real ? 0 : 60 * 864e5))) / (30 * 864e5)), part = w ? t.tickets / Math.max(1, totals(s, real, now).tickets) : 1;
  const paid = s.posts.filter(p => in_.has(p.code)).reduce((a, p) => a + p.pay, 0), clips = (real ? 0 : clipStats(s, false).reduce((a, k) => a + k.views, 0) * 0.62 * part) / 1000, own = cs.filter(x => x.inviteDone).length * INVITE.eur, invites = own + cs.filter(x => x.demo && x.src === 'friend' && !x.inviteDone && x.sold >= INVITE.after).length * INVITE.eur, adv = s.ads.filter(a => inWorld(a.ev, w) && !real).map(a => adNow(a, now)), gifts = cs.reduce((a, x) => a + giftOf(c, levelFor(x.tickets).n), 0), songs = w ? 0 : [...s.tracks.values()].filter(k => !real || !k.demo).reduce((a, k) => a + moneyOf(factsOf(s, k, now, real), k, rulesNow(s)).spent, 0);
  return close({
    joined: cs.length, posted: cs.filter(x => x.posts).length, views: t.views, clicks: t.clicks, tickets: t.tickets, sales: t.eur,
    lines: [
      { id: 'share', name: 'Creators’ share of tickets', eur: Math.max(0, t.earned - paid - own), how: 'Level by level, 5% to 12%' },
      { id: 'clips', name: 'Clips', eur: clips + paid, how: '€1 for 1,000 views, checked after 7 days' },
      { id: 'songs', name: 'Songs', eur: songs, how: 'Tests, paid song videos and reposts' },
      { id: 'gifts', name: 'Passes and gifts', eur: gifts, how: 'At the festival’s own cost' },
      { id: 'invites', name: 'Invites', eur: invites, how: '€10 when a friend has sold 3 tickets' },
      { id: 'ads', name: 'Ads and video rights', eur: adv.reduce((a, x) => a + x.spend + x.creator, 0), how: 'Only winners, weak ads stop' },
      { id: 'people', name: 'People', eur: c.people * months * part, how: `One person, ${months.toFixed(1)} months` },
      { id: 'soft', name: 'Software', eur: c.soft * months * part, how: 'Server, database, emails, AI' },
    ].filter(l => l.eur > 0 || ['share', 'clips'].includes(l.id)),
  });
}
/** Creators per level, today and a week ago. */
export function levelFlow(s: State, real: boolean, now: number) {
  const week = s.days.slice(-7).reduce((a, d) => a + d.bp + d.nb, 0) / Math.max(1, s.days.reduce((a, d) => a + d.bp + d.nb, 0)), sold = new Map<string, number>(), c = costsNow(s); for (const x of s.sales) if (now - x.at < 7 * 864e5 && !x.self) sold.set(x.code, (sold.get(x.code) ?? 0) + x.qty);
  const rows = LEVELS.map(l => ({ n: l.n, name: l.name, now: 0, before: 0, up: 0, tickets: 0, eur: 0, earned: 0, gifts: 0 })); let all = 0;
  for (const x of s.creators.values()) {
    if ((real && x.demo) || x.left) continue; const a = levelFor(x.tickets).n, past = Math.max(0, x.tickets - (sold.get(x.code) ?? 0) - (x.demo ? Math.round(x.seeded * week * (0.5 + (hash(x.code + 'w') % 100) / 100)) : 0)), b = levelFor(past).n, r = rows[a - 1];
    r.now++; if (now - x.joined > 7 * 864e5) rows[b - 1].before++; if (a > b) r.up++; r.tickets += x.sold; r.eur += x.eur; r.earned += x.earned; r.gifts += giftOf(c, a); all += x.sold;
  }
  return rows.map(r => ({ ...r, part: all ? r.tickets / all : 0 }));
}
export function byCountry(s: State, real: boolean, w?: W, n = 12) {
  const m = new Map<string, { cc: string; creators: number; views: number; clicks: number; tickets: number; eur: number; earned: number }>();
  for (const c of s.creators.values()) { if ((real && c.demo) || !inWorld(c.ev, w)) continue; const x = m.get(c.cc) ?? { cc: c.cc, creators: 0, views: 0, clicks: 0, tickets: 0, eur: 0, earned: 0 }; x.creators++; x.views += c.views; x.clicks += c.clicks; x.tickets += c.sold; x.eur += c.eur; x.earned += c.earned; m.set(c.cc, x); }
  return [...m.values()].sort((a, b) => b.eur - a.eur).slice(0, n).map(x => ({ ...x, name: COUNTRIES[x.cc].name }));
}
export const worlds = (s: State, real: boolean, now: number) => (['bp', 'nb'] as const).map(w => { const x = sheetNow(s, real, now, w); return { w, tickets: x.tickets, sales: x.sales, cost: x.cost, left: x.left, views: x.views, clicks: x.clicks }; });
