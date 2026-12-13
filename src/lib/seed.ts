// The demo world: invented creators, no real people (rules, Art. 9.5). Same seed, same world, on every server.
import { CITIES } from './geo.ts';
import { EVENTS, FORMATS, NICHES, STAR, eventById, eventFor, bonusOf, commission, sizeOf, type World } from './brand.ts';
import { fitScore, IN } from './score.ts';
import { convOf } from './market.ts';
import { rng, hash, pick, normal } from './rand.ts';

export type Creator = {
  code: string; slug: string; name: string; city: number; cc: string; platform: string; niche: string; doors: string[]; format: string; ev: string;
  followers: number; median: number; fit: number; status: 'approved' | 'check' | 'paused'; left?: boolean; joined: number; src: string; by?: string;
  tickets: number; sold: number; eur: number; earned: number; clicks: number; posts: number; views: number; missions: number; inviteDone?: boolean; seeded: number; /** The fixed fee of a big creator, when they accepted the rules, and whether the festivals may show their videos. */ fee?: number; rules?: number; reuse?: boolean;
  demo: boolean; keyHash?: string; perWeek: number; handle?: string; email?: string; lang?: string; social?: [string, number][]; runs?: World[];
};
const NAMES: Record<string, string> = {
  ro: 'Andrei Mara Vlad Ioana Radu Teo Ilinca Matei Daria Luca Sânziana Tudor', hu: 'Bence Dóra Máté Lili Ádám Réka Zsófi Levente', bg: 'Viktor Raya Boyan Mila Kaloyan Nia Stefan Elena',
  sl: 'Luka Ana Marko Tereza Filip Jana Nikola Petra', pl: 'Kuba Zosia Oskar Maja Antek Hania Igor Pola', de: 'Jonas Lena Felix Mia Emil Frieda Moritz Nele', it: 'Matteo Giulia Nico Sofia Edo Chiara Leo Bianca',
  fr: 'Hugo Chloé Malo Inès Jules Manon Enzo Lou', es: 'Pablo Lucía Iker Vega Álex Carla Noa Hugo', en: 'Callum Maisie Kofi Tilly Ash Rhys Priya Jude Erin Reece', no: 'Freja Elias Saga Noah Astrid Mikkel Aino Oskar', gr: 'Nikos Eleni Deniz Ece Arda Thalia Kerem Dafni', fa: 'Kai Zoe Min Rio Yuna Theo Luna Jay',
};
const GROUP: Record<string, string> = { RO: 'ro', MD: 'ro', HU: 'hu', BG: 'bg', RS: 'sl', HR: 'sl', SI: 'sl', MK: 'sl', BA: 'sl', CZ: 'sl', SK: 'sl', PL: 'pl', DE: 'de', AT: 'de', CH: 'de', IT: 'it', FR: 'fr', BE: 'fr', ES: 'es', PT: 'es', BR: 'es', GB: 'en', IE: 'en', NL: 'no', DK: 'no', SE: 'no', NO: 'no', FI: 'no', LT: 'sl', LV: 'sl', EE: 'no', GR: 'gr', TR: 'gr', AL: 'gr' };
const STAGE = 'Films;On Tour;Out Loud;After Dark;By the Sea;Unfiltered;In Motion;Goes Out;Live;Diaries;Outside;On Tape;Daily;Loves Bass;Barefoot;Nonstop;Off Map;In Colour'.split(';');
export const SOURCES: { id: string; name: string; where: string; share: number; rate: number; how: string }[] = [
  { id: 'friend', name: 'Invited by a creator', where: 'Every creator has an invite link', share: 0.36, rate: 0.31, how: 'Personal link in the app. Bonus after the friend sells 3 tickets.' },
  { id: 'ticket', name: 'After buying a ticket', where: 'Checkout page', share: 0.17, rate: 0.12, how: 'The buyer sees "Get your own code" right after paying.' },
  { id: 'ig-comment', name: 'Instagram comment', where: 'Reel on @beachplease', share: 0.14, rate: 0.19, how: 'Fans comment WORLDWIDE and get one private reply with the link.' },
  { id: 'tt-bio', name: 'TikTok bio and pinned comment', where: 'TikTok profile', share: 0.12, rate: 0.08, how: 'TikTok has no automatic messages in the EU, so the link sits in the bio and the pinned comment.' },
  { id: 'ig-story', name: 'Instagram story', where: 'Story with link sticker', share: 0.08, rate: 0.11, how: 'Link sticker, one link per story.' },
  { id: 'collab', name: 'Collab posts', where: 'Posts shared with big creators', share: 0.06, rate: 0.1, how: 'Both accounts publish the same reel. The collaborator has an own link.' },
  { id: 'follows', name: 'Already follow or tag us', where: 'Instagram creator marketplace, Tags and follows', share: 0.05, rate: 0.27, how: 'The team pastes the names and gets one personal link for each.' },
  { id: 'email', name: 'Email to past applicants', where: 'Old influencer form, with consent', share: 0.02, rate: 0.14, how: 'Three short emails. Stops at the first reply.' },
];
export const T0 = Date.UTC(2026, 11, 11, 22);            // Sat 12 Dec 2026, 00:00 in Bucharest
const DAY = 864e5;
/** The sample starts 90 days before the event, so the team sees three full months. */
export const SEASON = 90;
export const ascii = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').replace(/[^A-Za-z0-9 ]/g, '');
const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function seedCreators(): Creator[] {
  const r = rng(2027), out: Creator[] = [], used = new Set<string>([STAR]), names = new Set<string>(['Selly']), slugs = new Set<string>(['selly']);
  for (const c of CITIES) {
    const n = c.size === 3 ? 15 + Math.floor(r() * 18) : c.size === 2 ? 8 + Math.floor(r() * 7) : 3 + Math.floor(r() * 9);
    for (let k = 0; k < n; k++) {
      let first = '', name = ''; do { first = pick(r, NAMES[GROUP[c.cc] ?? 'fa'].split(' ')); name = `${first} ${pick(r, STAGE)}`; if (names.has(name)) name = `${first} ${pick(r, STAGE)} ${c.name}`; } while (names.has(name)); names.add(name);
      let code = ''; do code = `${ascii(first).toUpperCase().slice(0, 6)}-${pick(r, [...AB])}${pick(r, [...AB])}`; while (used.has(code)); used.add(code);
      let followers = Math.round(Math.min(2.1e6, Math.max(900, Math.exp(9.75 + normal(r) * 1.1))) / 10) * 10;
      let median = Math.round(followers * (0.07 + r() * 0.42)); const niche = pick(r, NICHES), perWeek = 1 + Math.floor(r() * 6);
      while (fitScore({ followers, median, perWeek }).total < IN + 2) { followers = Math.round(followers * 1.3); median = Math.round(median * 1.3); }      // the sample only holds people who passed
      const fit = fitScore({ followers, median, perWeek }).total, best = eventFor(niche).id; let slug = ascii(name.toLowerCase()).trim().replace(/\s+/g, '-'); if (slugs.has(slug)) slug += `-${slugs.size}`; slugs.add(slug);
      let s = r(), src = SOURCES[0].id; for (const x of SOURCES) { if (s < x.share) { src = x.id; break; } s -= x.share; }
      out.push({ code, slug, name, city: c.i, cc: c.cc, platform: r() < 0.58 ? 'TikTok' : r() < 0.75 ? 'Instagram' : 'YouTube', niche, doors: r() < 0.3 ? ['tickets', 'songs'] : ['tickets'], format: pick(r, FORMATS), ev: r() < 0.62 ? 'bp27' : best === 'bp27' ? pick(r, EVENTS).id : best,
        followers, median, fit, status: r() < 0.985 ? 'approved' : 'check', joined: T0 - Math.floor(Math.pow(r(), 1.6) * (SEASON - 2) * DAY), src, tickets: 0, sold: 0, eur: 0, earned: 0, clicks: 0, posts: 0, views: 0, missions: 0, seeded: 0, demo: true, perWeek });
    }
  }
  // A few sell a lot, most sell a little: the usual shape of affiliate sales.
  const boost: Record<string, number> = { GB: 0.9, RO: 0.8, HU: 0.7, DE: 0.5, BG: 0.5, IT: 0.3, PL: 0.3 };
  const order = out.map(c => ({ c, w: Math.log(c.median) * 0.55 + (boost[c.cc] ?? 0) + normal(r) * 1.5 })).sort((a, b) => b.w - a.w);
  order.forEach(({ c }, i) => {
    c.tickets = c.sold = Math.max(0, Math.round(560 / Math.pow(i + 2.4, 0.92) - 1.25 + (r() - 0.5) * 0.7));
    c.seeded = c.tickets; c.posts = c.tickets ? 1 + Math.floor(r() * 7) : r() < 0.34 ? 1 + Math.floor(r() * 2) : 0; c.views = Math.round(c.posts * c.median * (0.6 + r() * 0.8));
    const e = eventById(c.ev); c.eur = c.tickets * e.eur; c.earned = commission(0, c.tickets, e.eur) + bonusOf(c.followers, c.tickets); if (sizeOf(c.followers) === 'big' && c.tickets >= 14) { c.fee = 500; c.earned += c.fee; }
    c.clicks = Math.round(c.tickets / convOf(c.cc, c.format) + c.posts * (4 + r() * 30)); c.missions = c.posts ? Math.floor(r() * 5) : 0; if (c.posts) c.joined = Math.min(c.joined, T0 - (12 + (hash(c.code) % (SEASON - 14))) * DAY); c.views = Math.max(c.views, Math.round(c.clicks * (17 + r() * 26)));
  });
  // The hall signs up in Bucharest, so six of its ten places are free. The rest of the sample there lives in other cities of Romania.
  const hall = CITIES.find(c => c.name === 'Bucharest')!, others = CITIES.filter(c => c.cc === 'RO' && c !== hall).map(c => ({ c, n: out.filter(x => x.city === c.i).length, of: c.size === 1 ? 8 : 15 }));
  for (const x of out.filter(x => x.city === hall.i).sort((a, b) => b.tickets - a.tickets).slice(3)) {
    const to = others.sort((a, b) => a.n / a.of - b.n / b.of)[0]; to.n++; x.city = to.c.i;
    if (x.name.endsWith(hall.name)) { x.name = x.name.replace(hall.name, to.c.name); x.slug = ascii(x.name.toLowerCase()).trim().replace(/\s+/g, '-'); }
  }
  // Selly is the account we show on stage, two tickets short of the top level. Followers, views on an episode and posts are his
  // public numbers (YouTube API, 12 Dec 2026; TikTok and Instagram from CreatorDB, 1 Dec 2026). Clicks, tickets and money are invented.
  const me = { followers: 8687754, median: 621292, perWeek: 15 };
  out.push({ code: STAR, slug: 'selly', name: 'Selly', city: CITIES.find(c => c.name === 'Bucharest')!.i, cc: 'RO', platform: 'YouTube', niche: 'hip-hop', runs: ['bp', 'nb', 'gr'], doors: ['tickets', 'songs'], format: 'Getting there', ev: 'bp27', ...me, fit: fitScore(me).total, status: 'approved', joined: T0 - 41 * DAY, src: 'ig-comment',
    tickets: 298, sold: 298, eur: 298 * 125, earned: commission(0, 298, 125), clicks: 12430, posts: 12, views: 3046000, missions: 4, seeded: 298, demo: true, social: [['YouTube', 3950000], ['TikTok', 2500000], ['Instagram', 2237754]] });
  return out;
}
