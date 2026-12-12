// A tap on Spotify, Apple Music or YouTube Music: counted for the creator who brought the listener, then the shop opens.
import { NextResponse, type NextRequest } from 'next/server';
import { SHOPS, type Shop } from '@/lib/label';
import { tooFast, where } from '@/lib/session';
import { sync, write } from '@/lib/store';

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string; to: string }> }) {
  const { id, to } = await ctx.params, s = await sync(), t = s.tracks.get(id); if (!t || t.stopped || !t.step || !Object.hasOwn(SHOPS, to)) return NextResponse.redirect(new URL('/', req.url));
  const l = s.links.get(req.nextUrl.searchParams.get('l') ?? ''), mine = l?.to === 'song:' + id ? l : undefined, w = await where();
  if (!w.bot && !(await tooFast(60, 'listen'))) await write('listen', { song: id, code: mine?.code ?? '', to, cc: w.cc });
  const shop = t.out?.[to as Shop]; if (shop) return NextResponse.redirect(shop);
  const back = new URL(`/s/${id}`, req.url); if (mine) back.searchParams.set('l', mine.slug); back.searchParams.set('went', to); return NextResponse.redirect(back);      // a sample song has no shop
}
