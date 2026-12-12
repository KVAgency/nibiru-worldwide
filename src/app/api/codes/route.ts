// Every code the ticketing system has to accept, with the fan's gift. Ask again with ?since= to get only the new ones.
import { NextResponse, type NextRequest } from 'next/server';
import { sync } from '@/lib/store';

export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  const key = process.env.WEBHOOK_KEY;
  if (process.env.VERCEL && !key) return NextResponse.json({ error: 'Set WEBHOOK_KEY first' }, { status: 503 });
  if (key && req.headers.get('x-worldwide-key') !== key) return NextResponse.json({ error: 'Wrong key' }, { status: 401 });
  const since = Number(req.nextUrl.searchParams.get('since') ?? 0), s = await sync();
  return NextResponse.json({ codes: [...s.creators.values()].filter(c => c.status === 'approved' && c.joined > since).map(c => ({ code: c.code, gift: 'fast_lane', created: new Date(c.joined).toISOString() })) });
}
