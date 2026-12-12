import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { sync } from '@/lib/store';
import { isTeam, pinHash } from '@/lib/session';
import { Shell } from '@/components/hq/shell';
import { Gate } from '@/components/hq/gate';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Team | NIBIRU Worldwide' };
export default async function Page() {
  const s = await sync(), h = await headers(), origin = `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`;
  return (await isTeam(s)) ? <Shell locked={!!pinHash(s)} origin={origin} /> : <Gate />;
}
