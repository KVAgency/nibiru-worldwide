// Where a personal address goes. /selly is the page of a creator, /selly/bucharest-to-the-beach is one video, /selly/invite brings a friend.
import { NextResponse, type NextRequest } from 'next/server';
import { cookieOpts, where } from './session.ts';
import type { Creator } from './seed.ts';
import { write, type Link } from './store.ts';

/** Counts the click, remembers it for 30 days, opens the page with UTM tags. */
export async function openVideo(req: NextRequest, c: Creator, l: Link) {
  const w = await where(); if (!w.bot) await write('click', { slug: l.slug, code: c.code, cc: w.cc });
  const song = l.to.startsWith('song:') ? l.to.slice(5) : '', to = new URL(song ? `/s/${song}` : `/${c.slug}`, req.url), q = to.searchParams;
  if (song) q.set('l', l.slug); else q.set('v', l.path);
  q.set('utm_source', l.platform.toLowerCase()); q.set('utm_medium', 'creator'); q.set('utm_campaign', song ? `song-${song}` : l.to); q.set('utm_content', l.path);
  const lang = req.nextUrl.searchParams.get('lang'); if (lang) q.set('lang', lang);
  const res = NextResponse.redirect(to); res.cookies.set('ww_ref', `${c.code}~${l.slug}`, cookieOpts); return res;
}
/** A friend arrives: the creator who sent them is remembered until they join. */
export async function openInvite(req: NextRequest, c: Creator) {
  const w = await where(), run = req.nextUrl.searchParams.get('run'), to = new URL(run ? '/join' : '/', req.url);
  if (!w.bot) await write('visit', { src: 'friend', by: c.code, cc: w.cc, lang: w.lang });
  if (run) to.searchParams.set('run', run); to.searchParams.set('by', c.code);
  const res = NextResponse.redirect(to); res.cookies.set('ww_by', c.code, cookieOpts);
  if ((req.cookies.get('ww_src')?.value ?? 'direct') === 'direct') res.cookies.set('ww_src', 'friend', cookieOpts); return res;
}
