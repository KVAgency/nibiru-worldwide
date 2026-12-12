// One address per video, for example /selly/bucharest-to-the-beach, and the invitation /selly/invite
import { NextResponse, type NextRequest } from 'next/server';
import { openInvite, openVideo } from '@/lib/links';
import { bySlug, linkAt, sync } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ who: string; what: string }> }) {
  const { who, what } = await ctx.params, s = await sync(), c = bySlug(s, who.toLowerCase()), path = what.toLowerCase(); if (!c) return NextResponse.redirect(new URL('/', req.url));
  if (path === 'invite') return openInvite(req, c);
  const l = linkAt(s, c.code, path); return l ? openVideo(req, c, l) : NextResponse.redirect(new URL(`/${c.slug}`, req.url));
}
