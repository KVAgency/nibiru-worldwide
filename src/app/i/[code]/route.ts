// The short form of an invitation, for example /i/SELLY. It opens the same page as /selly/invite.
import { NextResponse, type NextRequest } from 'next/server';
import { openInvite } from '@/lib/links';
import { sync } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const c = (await sync()).creators.get((await ctx.params).code.toUpperCase()); return c ? openInvite(req, c) : NextResponse.redirect(new URL('/', req.url));
}
