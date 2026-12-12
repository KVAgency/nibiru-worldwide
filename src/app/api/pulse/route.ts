// Public numbers for the landing page: totals, the last sales, and who holds the ten passes of a city. Only creator names and cities.
import { NextResponse } from 'next/server';
import { lineup, newest, rankOf, sync, totals } from '@/lib/store';
import { CITIES } from '@/lib/geo';
import { STAR, eventById, levelFor } from '@/lib/brand';
import { peopleOf } from '@/lib/reach';

export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const s = await sync(), now = Date.now(), q = new URL(req.url).searchParams, city = q.get('city');
  if (city !== null) { const i = +city; return NextResponse.json({ list: CITIES[i] ? lineup(s, { city: i }, 11).filter(c => c.code !== STAR).slice(0, 10).map(c => ({ name: c.name, tickets: c.tickets, level: levelFor(c.tickets).n })) : [] }); }
  const t = totals(s, false, now);
  return NextResponse.json({
    now, people: Math.round(peopleOf(t.views)), tickets: t.tickets, paid: Math.round(t.earned), views: t.views, creators: t.creators, cities: t.cities, countries: t.countries, joins: q.has('stage') ? newest(s) : undefined,
    // Somebody reached the next level through a ticket sold here: their new pass drops onto the big screen.
    ups: q.has('stage') ? s.moments.filter(m => m.kind === 'level' && !m.demo && now - m.at < 6e5).slice(-6).flatMap(m => { const c = s.creators.get(m.code ?? ''); if (!c || c.left) return []; const l = levelFor(c.tickets); return [{ id: `${c.code} ${l.n}`, code: c.code, name: c.name, city: c.city, spot: rankOf(s, c.code, x => x.city === c.city).rank, level: l.n, up: l.name, pct: l.pct, sample: c.demo }]; }) : undefined,
    sales: s.sales.slice(-40).sort((a, b) => b.at - a.at).slice(0, 8).flatMap(x => { const c = s.creators.get(x.code); if (!c || x.self || (c.code === STAR && !q.has('stage'))) return []; const p = CITIES[c.city]; return [{ id: x.id, at: x.at, name: c.code === STAR ? 'Selly (sample)' : c.name, city: p.name, cc: c.cc, lat: p.lat, lng: p.lng, qty: x.qty, ev: eventById(x.ev).name, paid: Math.round(x.eur * levelFor(c.tickets).pct) / 100 }]; }),
  });
}
