// The ticketing system calls this after every sale: { order_id, code, event_id, qty, amount, currency, buyer_country, utm_content }. utm_content is the link of one video.
import { NextResponse, after, type NextRequest } from 'next/server';
import { soldNote } from '@/lib/push';
import { newId, sync, write } from '@/lib/store';
import { COUNTRIES, countryName } from '@/lib/geo';
import { EVENTS, nowCode, nowSlug } from '@/lib/brand';
import { int, text } from '@/lib/session';

const no = (error: string, status: number, x: object = {}) => NextResponse.json({ error, ...x }, { status });
export async function POST(req: NextRequest) {
  const key = process.env.WEBHOOK_KEY;
  if (process.env.VERCEL && !key) return no('Set WEBHOOK_KEY first', 503);
  if (key && req.headers.get('x-worldwide-key') !== key) return no('Wrong key', 401);
  const b = await req.json().catch(() => null), s = await sync(), code = nowCode(text(b?.code, 12).toUpperCase()), ev = EVENTS.find(x => x.id === b?.event_id), raw = text(b?.buyer_country, 2).toUpperCase(), cc = COUNTRIES[raw] ? raw : 'RO', id = text(b?.order_id, 40) || newId(8);
  if (!s.creators.has(code)) return no('Unknown code', 404);
  if (!ev) return no('Unknown event_id', 400, { allowed: EVENTS.map(x => x.id) });
  if (s.sales.some(x => x.id === id)) return NextResponse.json({ ok: true, order_id: id, repeated: true });
  const l = s.links.get(nowSlug(text(b.utm_content, 40).toLowerCase())), link = l?.code === code ? l.slug : undefined, qty = int(b.qty, 1, 20), paid = Number(b.amount) || 0, eur = paid <= 0 ? qty * ev.eur : b.currency === 'RON' ? Math.round((paid / 5.05) * 100) / 100 : paid;
  await write('sale', { id, code, link, ev: ev.id, qty, eur, cc, city: countryName(cc), via: 'ticketing system' }); after(() => soldNote(id));
  return NextResponse.json({ ok: true, order_id: id });
}
