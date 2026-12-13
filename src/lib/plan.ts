// The season planner: what a season brings and what it costs, from eight numbers anybody can move.
import { BONUS, IDEA, INVITE } from './brand.ts';

/** Draft costs, changed in Numbers. People and software are per month; a gift is what a pass or a seat costs the festival itself. */
export const COSTS = { people: 2000, soft: 250, months: 8, gift2: 15, gift3: 40, gift4: 120, gift5: 600, price: 120, fee: 500 };
/** Creators with 20,000 to 100,000 followers sell half of the tickets in the sample. Only full packs of 25 count, so the bonus comes to 85 cents on each of them. */
const MID = { part: 0.5, each: 0.85 };
export type Costs = typeof COSTS;
export const giftOf = (c: Costs, level: number) => [0, 0, c.gift2, c.gift3, c.gift4, c.gift5][level] ?? 0;
export type Line = { id: string; name: string; eur: number; how: string };
export type Sums = { joined: number; posted: number; views: number; clicks: number; tickets: number; sales: number; lines: Line[]; cost: number; left: number; perTicket: number; pct: number };
export const close = (x: Omit<Sums, 'cost' | 'left' | 'perTicket' | 'pct'>): Sums => { const cost = x.lines.reduce((a, l) => a + l.eur, 0); return { ...x, cost, left: x.sales - cost, perTicket: x.tickets ? cost / x.tickets : 0, pct: x.sales ? (cost / x.sales) * 100 : 0 }; };

/** joined: sign-ups. post: of 100, how many post. views: for each one who posts. taps: of 1,000 views. buys: of 100 taps. pct: share of a ticket. anyway: of 100 tickets, sold without us too. big: creators who get a fixed fee first. */
export type Dials = { joined: number; post: number; views: number; taps: number; buys: number; pct: number; anyway: number; big: number };
export const PLANS = {
  low: { joined: 10000, post: 20, views: 10000, taps: 6.2, buys: 2000 / 1240, pct: 6, anyway: 50, big: 10 },
  middle: { joined: 10000, post: 30, views: 24000, taps: 6.2, buys: 12000 / 4464, pct: 7, anyway: 50, big: 30 },
  high: { joined: 10000, post: 50, views: 40000, taps: 6.2, buys: 25000 / 12400, pct: 7.5, anyway: 50, big: 60 },
} satisfies Record<string, Dials>;
export type Plan = keyof typeof PLANS;
export function season(d: Dials, c: Costs = COSTS): Sums & { fresh: number; freshPct: number; /** Tickets sold for every euro spent: all of them, and only the new ones. */ back: number; backNew: number; /** Paid before the first ticket is sold, and how many tickets bring it back. */ first: number; cover: number } {
  const posted = Math.round((d.joined * d.post) / 100), views = posted * d.views, clicks = Math.round((views * d.taps) / 1000), tickets = Math.round((clicks * d.buys) / 100), sales = tickets * c.price, z = tickets / 12000, crew = Math.max(1, Math.round(d.joined / 10000)), n = [0, 0, 53, 32, 7, 3].map(x => Math.round(x * z));
  const x = close({
    joined: d.joined, posted, views, clicks, tickets, sales,
    lines: [
      { id: 'share', name: 'Creators’ share of tickets', eur: (sales * d.pct) / 100, how: `${d.pct}% on average, paid after the sale` },
      { id: 'people', name: 'People', eur: crew * c.people * c.months, how: `${crew === 1 ? 'One person' : `${crew} people`}, ${c.months} months` },
      { id: 'fees', name: 'Fixed fees', eur: d.big * c.fee, how: `${d.big} creators with 100,000 followers and more` },
      { id: 'bonus', name: 'Bonuses', eur: tickets * MID.part * MID.each, how: `€${BONUS.eur} for every ${BONUS.every} tickets, from 20,000 to 100,000 followers` },
      { id: 'gifts', name: 'Passes and gifts', eur: n.reduce((a, k, i) => a + k * giftOf(c, i), 0), how: `${n[2] + n[3] + n[4] + n[5]} creators above level 1, at the festival’s own cost` },
      { id: 'invites', name: 'Invites', eur: Math.round(400 * z) * INVITE.eur, how: '€10 when a friend has sold 3 tickets' },
      { id: 'ideas', name: 'Ideas', eur: ((sales / 7) * IDEA.pct) / 100, how: 'One ticket in seven comes from a recommended idea, 1% for the creator who had it' },
      { id: 'soft', name: 'Software', eur: crew * c.soft * c.months, how: 'Server, database, emails, AI' },
    ],
  });
  const fresh = Math.round(tickets * (1 - d.anyway / 100)), first = crew * (c.people + c.soft) * c.months + d.big * c.fee, each = tickets ? c.price - (x.cost - first) / tickets : 0;
  return { ...x, fresh, freshPct: fresh ? (x.cost / (fresh * c.price)) * 100 : 0, back: x.cost ? sales / x.cost : 0, backNew: x.cost ? (fresh * c.price) / x.cost : 0, first, cover: each > 0 ? Math.ceil(first / each) : 0 };
}
