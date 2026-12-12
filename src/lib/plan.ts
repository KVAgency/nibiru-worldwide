// The season planner: what a season brings and what it costs, from seven numbers anybody can move.
import { AD, CLIP, INVITE } from './brand.ts';

/** Draft costs, changed in Numbers. People and software are per month; a gift is what a pass or a seat costs the festival itself. */
export const COSTS = { people: 2000, soft: 250, months: 8, gift2: 15, gift3: 40, gift4: 120, gift5: 600, price: 120 };
export type Costs = typeof COSTS;
export const giftOf = (c: Costs, level: number) => [0, 0, c.gift2, c.gift3, c.gift4, c.gift5][level] ?? 0;
export type Line = { id: string; name: string; eur: number; how: string };
export type Sums = { joined: number; posted: number; views: number; clicks: number; tickets: number; sales: number; lines: Line[]; cost: number; left: number; perTicket: number; pct: number };
export const close = (x: Omit<Sums, 'cost' | 'left' | 'perTicket' | 'pct'>): Sums => { const cost = x.lines.reduce((a, l) => a + l.eur, 0); return { ...x, cost, left: x.sales - cost, perTicket: x.tickets ? cost / x.tickets : 0, pct: x.sales ? (cost / x.sales) * 100 : 0 }; };

/** joined: sign-ups. post: of 100, how many post. views: for each one who posts. taps: of 1,000 views. buys: of 100 taps. pct: share of a ticket. anyway: of 100 tickets, sold without us too. */
export type Dials = { joined: number; post: number; views: number; taps: number; buys: number; pct: number; anyway: number };
export const PLANS = {
  low: { joined: 10000, post: 20, views: 10000, taps: 6.2, buys: 2000 / 1240, pct: 5.5, anyway: 50 },
  middle: { joined: 10000, post: 30, views: 24000, taps: 6.2, buys: 12000 / 4464, pct: 6.5, anyway: 50 },
  high: { joined: 10000, post: 50, views: 40000, taps: 6.2, buys: 25000 / 12400, pct: 7.5, anyway: 50 },
} satisfies Record<string, Dials>;
export type Plan = keyof typeof PLANS;
export function season(d: Dials, c: Costs = COSTS): Sums & { fresh: number; freshPct: number } {
  const posted = Math.round((d.joined * d.post) / 100), views = posted * d.views, clicks = Math.round((views * d.taps) / 1000), tickets = Math.round((clicks * d.buys) / 100), sales = tickets * c.price, z = tickets / 12000, crew = Math.max(1, Math.round(d.joined / 10000)), n = [0, 0, 225, 38, 6, 1].map(x => Math.round(x * z));
  const x = close({
    joined: d.joined, posted, views, clicks, tickets, sales,
    lines: [
      { id: 'share', name: 'Creators’ share of tickets', eur: (sales * d.pct) / 100, how: `${d.pct}% on average, paid after the sale` },
      { id: 'clips', name: 'Clips', eur: (views * 0.2 * CLIP.eurPer1000) / 1000, how: 'One view in five comes from a paid clip, €1 for 1,000' },
      { id: 'people', name: 'People', eur: crew * c.people * c.months, how: `${crew === 1 ? 'One person' : `${crew} people`}, ${c.months} months` },
      { id: 'gifts', name: 'Passes and gifts', eur: n.reduce((a, k, i) => a + k * giftOf(c, i), 0), how: `${n[2] + n[3] + n[4] + n[5]} creators above level 1, at the festival’s own cost` },
      { id: 'invites', name: 'Invites', eur: Math.round(400 * z) * INVITE.eur, how: '€10 when a friend has sold 3 tickets' },
      { id: 'rights', name: 'Video rights for ads', eur: Math.round(20 * z) * AD.fee, how: '€100 for a winning video' },
      { id: 'soft', name: 'Software', eur: crew * c.soft * c.months, how: 'Server, database, emails, AI' },
    ],
  });
  const fresh = Math.round(tickets * (1 - d.anyway / 100));
  return { ...x, fresh, freshPct: fresh ? (x.cost / (fresh * c.price)) * 100 : 0 };
}
