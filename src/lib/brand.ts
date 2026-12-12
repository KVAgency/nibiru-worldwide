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
export const eventById = (id?: string) => EVENTS.find(e => e.id === id) ?? EVENTS[0];

// Draft rates. The organiser sets the final ones.
export const LEVELS = [
  { n: 1, name: 'Insider', at: 0, pct: 5, perk: 'Your code, your page, your first mission' },
  { n: 2, name: 'Performer', at: 10, pct: 6, perk: 'One festival pass' },
  { n: 3, name: 'Elite Performer', at: 50, pct: 8, perk: 'Two passes and Golden Circle' },
  { n: 4, name: 'All-Star Performer', at: 200, pct: 10, perk: 'VIP for two and a backstage tour' },
  { n: 5, name: 'Brand Ambassador', at: 500, pct: 12, perk: 'Travel, Ultra VIP and your own campaign' },
];
export const INVITE = { after: 3, tickets: 5, eur: 10 };            // one step only, paid on real sales
export const CLIP = { eurPer1000: 1, min: 4, cap: 200, countDays: 7, checkDays: 3, keep: 80, share: 20 };
export const AD = { fee: 100, pct: 2 };                                // draft: when a creator's video runs as an ad
export const ACCENT: Record<World, string> = { bp: '#14ff2c', nb: '#ff9fdb', gr: '#8fd6ff' };
export const CITY_GOAL = 10;
export const REF_DAYS = 30;

export const levelFor = (tickets: number) => [...LEVELS].reverse().find(l => tickets >= l.at)!;
export const nextLevel = (tickets: number) => LEVELS.find(l => l.at > tickets);
/** Each ticket is paid at the rate of the level the creator had when it was sold. */
export function commission(before: number, qty: number, eurEach: number) {
  let sum = 0;
  for (let i = 0; i < qty; i++) sum += (eurEach * levelFor(before + i).pct) / 100;
  return Math.round(sum * 100) / 100;
}
export const clipPay = (views: number) => {
  const eur = Math.min(CLIP.cap, (views / 1000) * CLIP.eurPer1000);
  return eur < CLIP.min ? 0 : Math.round(eur * 100) / 100;
};
export const NICHES = ['hip-hop', 'travel', 'lifestyle', 'k-pop', 'electronic', 'rock', 'retro', 'comedy', 'dance'];
export const PLATFORMS = ['TikTok', 'Instagram', 'YouTube'] as const;
// What a video is about. The AI learns which of these sells in which country.
export const FORMATS = ['Getting there', 'What it costs', 'Crowd POV', 'Day at the beach', 'Myth or true', 'With friends'];
