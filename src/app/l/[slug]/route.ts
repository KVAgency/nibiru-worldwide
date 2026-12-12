// The short form of a video link, for example /l/selly-trip. It opens the same page as /selly/bucharest-to-the-beach.
import { NextResponse, type NextRequest } from 'next/server';
import { openVideo } from '@/lib/links';
import { nowSlug } from '@/lib/brand';
import { sync } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const s = await sync(), l = s.links.get(nowSlug((await ctx.params).slug.toLowerCase())), c = l && s.creators.get(l.code); return l && c ? openVideo(req, c, l) : NextResponse.redirect(new URL('/', req.url));
}
