import { NextResponse } from 'next/server';
import { sync } from '@/lib/store';
import { levelFor, nowCode } from '@/lib/brand';

export const dynamic = 'force-dynamic';
export async function GET(_: Request, ctx: { params: Promise<{ code: string }> }) {
  const c = (await sync()).creators.get(nowCode((await ctx.params).code.toUpperCase()));
  if (!c || c.left) return NextResponse.json({ error: 'Unknown code' }, { status: 404 });
  return NextResponse.json({ code: c.code, name: c.name, level: levelFor(c.tickets).name, tickets: c.sold, clicks: c.clicks, revenue_eur: c.eur });
}
