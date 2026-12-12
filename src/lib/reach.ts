// How many people our creators reach, and who those people are. Estimates, counted from views, visits and sales.
// Pure numbers, no call to any platform: the same file works on the team screens and in the planner.

/** People aged 14 to 34 we count at most: about half of that age in our 40 countries, the half that is on these apps every day. */
export const POOL = 120e6;
/** One person sees at least this many of our videos: their creator posts more than once. */
export const REPEAT = 2.2;
/** Different people behind a number of views. The more views, the more often the same person comes back. */
export const peopleOf = (views: number) => { const v = Math.max(0, views) / REPEAT; return v / (1 + v / POOL); };

export type Two = [bp: number, nb: number];
/** One day: views, visits, tickets and money, for Beach, Please! and for NIBIRU. */
export type Day = { at: number; v: Two; c: Two; t: Two; e: Two };
export type Key = 'v' | 'c' | 't' | 'e';
export const sum = (days: Day[], k: Key, side?: 0 | 1) => days.reduce((a, d) => a + (side === undefined ? d[k][0] + d[k][1] : d[k][side]), 0);
/** People reached so far, day by day: somebody who was counted once is not counted again. */
export const growth = (days: Day[]) => { let run = 0; return days.map(d => ({ at: d.at, p: peopleOf((run += d.v[0] + d.v[1])) })); };

export const AGES = ['Under 18', '18 to 24', '25 to 34', '35 to 44', '45 and over'];
const AGE: Two[] = [[16, 11], [48, 41], [25, 31], [8, 12], [3, 5]], WOMEN: Two = [47, 53];
export const DEVICES: [string, number][] = [['Phone', 93], ['Computer', 5], ['Tablet', 2]];
/** Of 100 views, how many fall in each hour of the day. */
export const HOURS = [4.6, 2.9, 1.6, 0.9, 0.6, 0.7, 1.3, 2.2, 2.7, 2.6, 2.7, 3.1, 4, 4.3, 4.1, 4.4, 5, 5.7, 6.4, 7.4, 8.4, 9, 8.6, 6.8];
/** Age and women of 100 people, for the mix of the two festivals behind these views. */
export function who(bp: number, nb: number) {
  const a = bp + nb > 0 ? bp / (bp + nb) : 1, mix = (x: Two) => x[0] * a + x[1] * (1 - a); return { ages: AGE.map(mix), women: mix(WOMEN) };
}

/** An average order, and what one buyer brings in two summers. */
export const ORDER: Two = [250, 140], BUYER: Two = [440, 220];
/** Of 100 visits, how many open the shop; of 100 who open it, how many put a ticket in the basket. */
const SHOP = 0.34, BASKET = 0.15;
export function path(days: Day[]) {
  const visits = sum(days, 'c'), shop = visits * SHOP, orders = sum(days, 'e', 0) / ORDER[0] + sum(days, 'e', 1) / ORDER[1], views = sum(days, 'v');
  return { views, people: peopleOf(views), visits, shop, basket: Math.max(orders, shop * BASKET), orders, tickets: sum(days, 't'), eur: sum(days, 'e') };
}

/** Of 100 followers, how many watch a video of their creator. */
export const WATCH = 16;
/** A month with more creators. */
export function month(creators: number, followers: number, videos: number) { const views = creators * videos * ((followers * WATCH) / 100); return { videos: creators * videos, views, people: peopleOf(views) }; }

const one = (x: number) => x.toFixed(1).replace(/\.0$/, '');
/** 42.1M, 68M, 2.4 billion. */
export const big = (n: number) => (n >= 999.5e6 ? `${one(n / 1e9)} billion` : n >= 999500 ? `${one(n / 1e6)}M` : n >= 1e5 ? `${Math.round(n / 1e3)}k` : Math.round(n).toLocaleString('en-GB'));
