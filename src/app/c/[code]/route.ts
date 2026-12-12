// The code of a creator also opens their page: /c/SELLY goes to /selly
import { NextResponse, type NextRequest } from 'next/server';
import { nowCode } from '@/lib/brand';
import { sync } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const c = (await sync()).creators.get(nowCode(decodeURIComponent((await ctx.params).code).toUpperCase())); return NextResponse.redirect(new URL(c && !c.left ? `/${c.slug}${req.nextUrl.search}` : '/', req.url));
}
