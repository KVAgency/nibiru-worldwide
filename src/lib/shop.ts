import type { Lang } from './geo.ts';

/** The official product page of every event, at the choice of tickets. A link saved in Settings takes its place. */
const NIBIRU: Record<string, string> = { galaxia: 'galaxia-2027', nebula: 'nebulax-2027', rock: 'rock-days-2027', kpop: 'kpop-days-2027', stardust: 'stardust-2027', retro: 'retrograde-2027' };
export const official = (ev: string, lang: Lang = 'en') => (NIBIRU[ev] ? `https://nibiru.net/${lang === 'ro' ? '' : 'en/'}event/${NIBIRU[ev]}?ticketSelection=true` : 'https://tickets.beach-please.ro/en');
/** The shop with clean UTM tags: which creator, which video, which event. The team's own shop link also gets the creator's code. */
export function shopLink(base: string | undefined, code: string, ev: string, slug?: string, platform?: string, lang: Lang = 'en') {
  const u = new URL(base || official(ev, lang));
  for (const [k, v] of Object.entries({ ...(base ? { code } : {}), utm_source: (platform ?? 'creator').toLowerCase(), utm_medium: 'creator', utm_campaign: ev, utm_content: slug || 'bio', utm_term: code })) u.searchParams.set(k, v);
  return u.toString();
}
