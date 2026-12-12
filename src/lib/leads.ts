// Turns a pasted list or a CSV from any tool into names we can contact. One per line, in any order:
// @mila.outside TikTok Vienna 24000     or     https://www.tiktok.com/@mila.outside, 24k, Vienna, travel
import { CITIES, COUNTRIES } from './geo.ts';
import { NICHES } from './brand.ts';
import { makeLead, type Lead } from './outreach.ts';

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const size = (s: string) => { const m = s.replace(/[\s.,](?=\d{3}\b)/g, '').match(/^(\d+(?:[.,]\d+)?)\s*([km])?$/i); return m ? Math.round(parseFloat(m[1].replace(',', '.')) * (m[2]?.toLowerCase() === 'm' ? 1e6 : m[2] ? 1e3 : 1)) : 0; };
export function parseLeads(raw: string, cc: string, from: string): Lead[] {
  const out: Lead[] = [], now = Date.now(), seen = new Set<string>();
  for (const line of raw.split(/\r?\n/).slice(0, 2000)) {
    const url = line.match(/(tiktok|instagram|youtube)\.com\/@?([\w.-]+)/i), at = line.match(/@([\w.-]{2,40})/), handle = (url?.[2] ?? at?.[1] ?? '').replace(/^@/, '').replace(/[.,]+$/, ''); if (!handle) continue;
    const rest = line.replace(/https?:\S+/g, ' ').replace(/@[\w.-]+/g, ' '), low = fold(rest), email = rest.match(/[^\s,;]+@[^\s,;]+\.[a-z]{2,}/i)?.[0];
    const platform = url ? { tiktok: 'TikTok', instagram: 'Instagram', youtube: 'YouTube' }[url[1].toLowerCase()]! : /insta|\big\b/.test(low) ? 'Instagram' : /youtube|\byt\b/.test(low) ? 'YouTube' : 'TikTok', key = platform + handle.toLowerCase(); if (seen.has(key)) continue; seen.add(key);
    const city = CITIES.find(c => new RegExp(`(^|[^a-z])${fold(c.name).replace(/[^a-z ]/g, '.')}([^a-z]|$)`).test(low)), land = Object.entries(COUNTRIES).find(([, c]) => low.includes(fold(c.name)))?.[0], nums = rest.split(/[,;\t|]| {1,}/).map(x => size(x.trim())).filter(n => n >= 100);
    out.push(makeLead({ handle, platform, cc: city?.cc ?? land ?? (COUNTRIES[cc] ? cc : 'RO'), city: city?.i, followers: nums.length ? Math.max(...nums) : 5000, median: nums.length > 1 ? Math.min(...nums) : undefined, niche: NICHES.find(n => low.includes(n)), from, email }, now));
  }
  return out;
}
