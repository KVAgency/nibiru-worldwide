import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { newest, sync, totals } from '@/lib/store';
import { CITIES } from '@/lib/geo';
import { Stage } from '@/components/stage';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Big screen | NIBIRU Worldwide' };
export default async function Page() {
  const s = await sync(), h = await headers(), origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`, t = totals(s, false, Date.now()), max = Math.max(...t.per);
  return <Stage origin={origin} dots={CITIES.map(c => ({ lat: c.lat, lng: c.lng, w: Math.sqrt(t.per[c.i] / max) }))} first={{ tickets: t.tickets, creators: t.creators, cities: t.cities, joins: newest(s), sales: [] }} />;
}
