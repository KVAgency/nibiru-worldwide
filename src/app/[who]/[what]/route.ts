// One address per video, for example /selly/bucharest-to-the-beach, one per festival, /selly/nibiru, and the invitation /selly/invite
import { NextResponse, type NextRequest } from 'next/server';
import { openInvite, openVideo } from '@/lib/links';
import { PAGE } from '@/lib/brand';
import { me } from '@/lib/session';
import { bySlug, linkAt, sync } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ who: string; what: string }> }) {
  const { who, what } = await ctx.params, s = await sync(), c = bySlug(s, who.toLowerCase()) ?? ((await me(s)) && bySlug(s, who.toLowerCase())), path = what.toLowerCase(); if (!c) return NextResponse.redirect(new URL('/', req.url));
  if (path === 'invite') return openInvite(req, c);
  if (Object.hasOwn(PAGE, path)) { const to = new URL(`/${c.slug}${req.nextUrl.search}`, req.url); to.searchParams.set('ev', PAGE[path]); return NextResponse.redirect(to); }
  const l = linkAt(s, c.code, path); return l ? openVideo(req, c, l) : NextResponse.redirect(new URL(`/${c.slug}`, req.url));
}
