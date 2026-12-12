/** Score at sign-up, 0 to 100. Three numbers count, all typed by the creator: views on a normal video, followers, posts a day. */
export type Profile = { followers: number; median: number; perWeek: number };
export type Part = { label: string; got: number; max: number; why: string };
export const IN = 30;              // points for a city spot. Below it, three sold tickets or one song video with 5,000 views open the same door
export const PROVE = { tickets: 3, views: 5000 };
/** "12k", "1.2M", "12.000" and "12 000" are all a number. */
export const readCount = (v: string) => { const m = v.trim().toLowerCase().match(/^([\d.,\s]+?)\s*(k|mii|m)?$/), u = m && { k: 1e3, mii: 1e3, m: 1e6 }[m[2] ?? '']; return !m ? 0 : Math.round(u ? parseFloat(m[1].replace(/\s/g, '').replace(',', '.')) * u : +m[1].replace(/\D/g, '')) || 0; };
const fmt = (n: number) => n.toLocaleString('en-GB');
/** Every ten times more counts the same: from 300 to 3,000 views is as hard as from 30,000 to 300,000. */
const climb = (n: number, from: number, to: number, max: number) => (n <= from ? 0 : Math.round(Math.min(1, Math.log(n / from) / Math.log(to / from)) * max));

export function fitScore(p: Profile): { total: number; parts: Part[] } {
  const day = p.perWeek / 7, parts: Part[] = [
    { label: 'Views', max: 50, got: climb(p.median, 300, 3e5, 50), why: fmt(p.median) },
    { label: 'Followers', max: 30, got: climb(p.followers, 1e3, 1e6, 30), why: fmt(p.followers) },
    { label: 'Posts a day', max: 20, got: Math.round(Math.min(20, day <= 1 ? day * 8 : 8 + 12 * (Math.log(day) / Math.log(5)))), why: day < 1 ? '< 1' : `${Math.round(day * 10) / 10}` },
  ];
  return { total: parts.reduce((a, b) => a + b.got, 0), parts };
}

/** After the first clicks, half of the score comes from results: buyers per 100 clicks and finished missions. */
export function liveScore(fit: number, s: { clicks: number; tickets: number; missions: number }) {
  if (s.clicks < 20) return fit;
  const conv = Math.min(1, s.tickets / s.clicks / 0.04), done = Math.min(1, s.missions / 4);
  return Math.round(fit * 0.5 + (conv * 0.75 + done * 0.25) * 50);
}
/** 30 points: in at once. Less, or numbers that look bought or too big to believe: a person looks, or three sold tickets prove it. */
export function review(p: Profile, total: number): 'approved' | 'check' {
  if (p.followers > 5000 && p.median / p.followers < 0.004) return 'check';
  if (p.followers > 2e6 || (p.median > 1e5 && p.median > p.followers * 30)) return 'check';
  return total >= IN ? 'approved' : 'check';
}
