// Vercel calls this every night. Without the secret it still works, but only once in 20 hours, so nobody can wear it out.
import { NextResponse, type NextRequest } from 'next/server';
import { night } from '@/lib/sources';
import { sync } from '@/lib/store';

export const maxDuration = 60;
export async function GET(req: NextRequest) {
  const key = process.env.CRON_SECRET, s = await sync(); if (key && req.headers.get('authorization') !== `Bearer ${key}`) return NextResponse.json({ error: 'Wrong key' }, { status: 401 });
  if (!key && s.night && Date.now() - s.night.at < 20 * 36e5) return NextResponse.json({ ok: true, already: new Date(s.night.at).toISOString() });
  const n = await night(req.nextUrl.origin); return NextResponse.json({ ok: true, youtube: n.youtube, songs: n.songs, climb: n.climb.length, stop: n.stop.length, wrote: n.wrote });
}
