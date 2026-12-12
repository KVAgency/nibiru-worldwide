// Entry link for every post, story and email, for example /go/ig-story. The first source wins for 30 days.
import { NextResponse, type NextRequest } from 'next/server';
import { write } from '@/lib/store';
import { SOURCES } from '@/lib/seed';
import { cookieOpts, where } from '@/lib/session';

export async function GET(req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const slug = (await ctx.params).slug.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40), src = slug.startsWith('x-') ? 'follows' : slug, w = await where();
  if (!w.bot) await write('visit', { src, slug, cc: w.cc, lang: w.lang });
  const to = new URL(slug === 'stage' ? '/join' : '/', req.url);
  to.searchParams.set('from', slug);
  to.searchParams.set('utm_source', SOURCES.some(x => x.id === src) ? src : 'custom');
  to.searchParams.set('utm_medium', 'inbound');
  to.searchParams.set('utm_campaign', 'creators-2027');
  const res = NextResponse.redirect(to);
  if ((req.cookies.get('ww_src')?.value ?? 'direct') === 'direct') res.cookies.set('ww_src', src, cookieOpts);
  if (slug.startsWith('x-')) res.cookies.set('ww_lead', slug.slice(2), cookieOpts);
  return res;
}
