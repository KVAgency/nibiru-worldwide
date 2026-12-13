// Every name, price, level and rate lives here. Rename the whole product in one file.
export const BRAND = {
  product: 'NIBIRU Worldwide',
  by: 'Hackstage prototype by Alex and Darius. Not an official festival site.',
  place: 'Costinești', country: 'Romania', lat: 43.95, lng: 28.64,
};

export type World = 'bp' | 'nb' | 'gr';
export const WORLDS: Record<World, string> = { bp: 'Beach, Please!', nb: 'NIBIRU', gr: 'Global Records' };

export type Ev = { id: string; world: World; name: string; from: string; to: string; eur: number; perk: boolean; niche: string };
// Public prices, December 2026. Lei prices turned into euro at 5.05.
export const EVENTS: Ev[] = [
  { id: 'bp27', world: 'bp', name: 'Beach, Please! 2027', from: '2027-07-07', to: '2027-07-11', eur: 125, perk: true, niche: 'hip-hop' },
  { id: 'galaxia', world: 'nb', name: 'Galaxia', from: '2027-07-15', to: '2027-07-18', eur: 107, perk: true, niche: 'electronic' },
  { id: 'nebula', world: 'nb', name: 'Nebula X', from: '2027-07-22', to: '2027-07-25', eur: 39, perk: true, niche: 'lifestyle' },
  { id: 'rock', world: 'nb', name: 'Rock Days', from: '2027-07-31', to: '2027-08-01', eur: 47, perk: true, niche: 'rock' },
  { id: 'kpop', world: 'nb', name: 'K-Pop Days', from: '2027-08-06', to: '2027-08-08', eur: 87, perk: true, niche: 'k-pop' },
  { id: 'stardust', world: 'nb', name: 'Stardust', from: '2027-08-13', to: '2027-08-15', eur: 47, perk: true, niche: 'travel' },
  { id: 'retro', world: 'nb', name: 'Retrograde', from: '2027-08-27', to: '2027-08-29', eur: 93, perk: true, niche: 'retro' },
];
/** The account we show: Selly. Followers are his public numbers, sales are invented. */
export const STAR = 'SELLY';
/** Links that were shared before Selly became the sample. They still open. */
export const nowCode = (code: string) => (code === 'LENA-7K' ? STAR : code), nowSlug = (slug: string) => (slug === 'lena-trip' ? 'selly-trip' : slug);
export const PHOTO: Record<string, string> = { Selly: '/people/selly-2.webp' };
/** What a creator chooses in the quiz, and where it leads: the event of their page and the door that opens first. */
export const RUNS: Record<World, { niche: string; ev: string; doors: string[] }> = {
  bp: { niche: 'hip-hop', ev: 'bp27', doors: ['tickets', 'songs'] }, nb: { niche: 'electronic', ev: 'galaxia', doors: ['tickets', 'songs'] }, gr: { niche: 'dance', ev: 'bp27', doors: ['songs', 'tickets'] },
};
/** Several brands together. The first one colours the pass and the app, the first festival is the page of the creator, songs open only for who chose them. */
export function joinRuns(picked: unknown): { runs: World[]; niche: string; ev: string; doors: string[] } {
  const list = [...new Set(Array.isArray(picked) ? picked : [picked])].filter((x): x is World => Object.hasOwn(RUNS, String(x))), runs = list.length ? list : (['bp'] as World[]), main = runs[0], fest = runs.find(x => x !== 'gr');
  return { runs, niche: RUNS[main].niche, ev: RUNS[fest ?? main].ev, doors: main === 'gr' ? ['songs', 'tickets'] : runs.includes('gr') ? ['tickets', 'songs'] : ['tickets'] };
}
export const runsOf = (c: { runs?: World[]; doors: string[]; ev: string }): World[] => c.runs ?? c.doors.map(x => (x === 'songs' ? 'gr' : eventById(c.ev).world));
/** The page of a creator for each festival: /selly is the first one, /selly/nibiru the other. */
export const PAGE: Record<string, string> = { 'beach-please': RUNS.bp.ev, nibiru: RUNS.nb.ev };
export const pagesOf = (c: { runs?: World[]; doors: string[]; ev: string; slug: string }) => { const own = eventById(c.ev).world; return runsOf(c).filter(w => w !== 'gr').map(w => ({ w, path: w === own ? c.slug : `${c.slug}/${w === 'bp' ? 'beach-please' : 'nibiru'}` })); };
export const eventFor = (niche: string) => EVENTS.find(e => e.niche === niche) ?? EVENTS[0];
export const eventById = (id?: string) => EVENTS.find(e => e.id === id) ?? EVENTS[0];

// Tickets sold in a season and the share of each ticket. The organiser sets the final ones.
/** One material for each level, the same on every page: 0 is a pass that is not switched on yet, then night green, copper, steel, gold and chrome. */
export const LEVEL_COLOR = ['#c3c9d1', '#b6f5c2', '#ffb083', '#b9dcff', '#ffd766', '#f4f8ff'];
export const METAL = ['#3a3f47', 'linear-gradient(135deg, #4f8a5e, #12271a 60%)', 'linear-gradient(135deg, #ffd9c2, #c8683a 46%, #6b2d13)', 'linear-gradient(135deg, #eff7ff, #86acd2 46%, #304b69)', 'linear-gradient(135deg, #fff3c4, #dda922 46%, #7a5200)', 'linear-gradient(135deg, #fff, #b9a3ff 22%, #9ad8ff 40%, #f4f8ff 52%, #3a4250 68%, #ffb0e0 86%, #fff)'];
export const LEVELS = [
  { n: 1, name: 'Insider', at: 0, pct: 5, perk: 'Your link, your page, your first mission' },
  { n: 2, name: 'Performer', at: 25, pct: 7.5, perk: 'One festival pass' },
  { n: 3, name: 'Elite Performer', at: 50, pct: 10, perk: 'Two passes and Golden Circle' },
  { n: 4, name: 'All-Star Performer', at: 150, pct: 12.5, perk: 'VIP for two and a backstage tour' },
  { n: 5, name: 'Brand Ambassador', at: 300, pct: 15, perk: 'Travel, Ultra VIP and your own campaign' },
];
export const INVITE = { after: 3, tickets: 5, eur: 10 };            // one step only, paid on real sales
export const IDEA = { pct: 1 };                                       // draft: for the creator whose idea another creator films
export const ACCENT: Record<World, string> = { bp: '#14ff2c', nb: '#ff9fdb', gr: '#8fd6ff' };
export const CITY_GOAL = 10;
/** 04/10 for the first ten of a city, #14 for everybody after them. */
export const seat = (n: number) => (n > CITY_GOAL ? `#${n}` : `${String(n).padStart(2, '0')}/${CITY_GOAL}`);
export const REF_DAYS = 30;

export const levelFor = (tickets: number) => [...LEVELS].reverse().find(l => tickets >= l.at)!;
export const nextLevel = (tickets: number) => LEVELS.find(l => l.at > tickets);
/** Each ticket is paid at the rate of the level the creator had when it was sold. */
export function commission(before: number, qty: number, eurEach: number) {
  let sum = 0;
  for (let i = 0; i < qty; i++) sum += (eurEach * levelFor(before + i).pct) / 100;
  return Math.round(sum * 100) / 100;
}
/** Three sizes, three ways to be paid. Draft: the organiser sets the final amounts. */
export const SIZES = [{ id: 'small', from: 1000 }, { id: 'mid', from: 20000 }, { id: 'big', from: 100000 }] as const;
export type Size = (typeof SIZES)[number]['id'];
export const sizeOf = (followers: number): Size => (followers >= SIZES[2].from ? 'big' : followers >= SIZES[1].from ? 'mid' : 'small');
/** The middle size gets this on top of the share, every time another 25 tickets are sold. The big ones agree on a fixed fee first. */
export const BONUS = { every: 25, eur: 50 };
export const bonusOf = (followers: number, sold: number) => (sizeOf(followers) === 'mid' ? Math.floor(sold / BONUS.every) * BONUS.eur : 0);
export const PAY: Record<Size, string> = { small: 'A share of every ticket', mid: `A share, and €${BONUS.eur} for every ${BONUS.every} tickets`, big: 'A fixed fee and a share' };
export const NICHES = ['hip-hop', 'travel', 'lifestyle', 'k-pop', 'electronic', 'rock', 'retro', 'comedy', 'dance'];
export const PLATFORMS = ['TikTok', 'Instagram', 'YouTube'] as const;
// What a video is about. The AI learns which of these sells in which country.
export const FORMATS = ['Getting there', 'What it costs', 'Crowd POV', 'Day at the beach', 'Myth or true', 'With friends'];
