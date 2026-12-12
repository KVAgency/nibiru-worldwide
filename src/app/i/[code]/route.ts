// A creator's invite link, for example /i/LENA-7K
import { NextResponse, type NextRequest } from 'next/server';
import { sync, write } from '@/lib/store';
import { cookieOpts, where } from '@/lib/session';

export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const code = (await ctx.params).code.toUpperCase(), s = await sync(), to = new URL('/', req.url), w = await where();
  if (!s.creators.has(code)) return NextResponse.redirect(to);
  if (!w.bot) await write('visit', { src: 'friend', by: code, cc: w.cc, lang: w.lang });
  to.searchParams.set('by', code);
  const res = NextResponse.redirect(to);
  res.cookies.set('ww_by', code, cookieOpts);
  if ((req.cookies.get('ww_src')?.value ?? 'direct') === 'direct') res.cookies.set('ww_src', 'friend', cookieOpts);
  return res;
}
