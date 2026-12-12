// One link per video, for example /l/lena-trip. Counts the click, remembers it for 30 days, opens the fan page with UTM tags.
import { NextResponse, type NextRequest } from 'next/server';
import { sync, write } from '@/lib/store';
import { cookieOpts, where } from '@/lib/session';

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const slug = (await ctx.params).slug.toLowerCase(), s = await sync(), l = s.links.get(slug), w = await where();
  if (!l) return NextResponse.redirect(new URL('/', req.url));
  if (!w.bot) await write('click', { slug, code: l.code, cc: w.cc });
  const song = l.to.startsWith('song:') ? l.to.slice(5) : '', to = new URL(song ? `/s/${song}` : `/c/${l.code}`, req.url), q = to.searchParams;
  q.set('l', slug);
  if (!song) q.set('ev', l.to);
  q.set('utm_source', l.platform.toLowerCase());
  q.set('utm_medium', 'creator');
  q.set('utm_campaign', song ? `song-${song}` : l.to);
  q.set('utm_content', slug);
  const res = NextResponse.redirect(to);
  res.cookies.set('ww_ref', `${l.code}~${slug}`, cookieOpts);
  return res;
}
