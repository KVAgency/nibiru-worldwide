import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { dropNow, heat, lineup, rankOf, sync } from '@/lib/store';
import { CITIES, inEurope } from '@/lib/geo';
import { FORMATS, INVITE, bonusOf, commission, eventById, nowCode } from '@/lib/brand';
import type { Creator } from '@/lib/seed';
import { hash, rng } from '@/lib/rand';
import { isTeam, langFor, me } from '@/lib/session';
import { dues, videos } from '@/lib/hq';
import { STEPS, broughtBy, openIn, rulesNow, songsNow } from '@/lib/label';
import { lineIn, hookOf } from '@/lib/lines';
import { ideasFor, recEarn, recNow, starters, whyFor } from '@/lib/recs';
import { news } from '@/lib/news';
import { aiOn } from '@/lib/ai';
import { collabText } from '@/lib/collab';

export const dynamic = 'force-dynamic';
const two = (n: number) => Math.round(n * 100) / 100;
/** A sample creator's sales from before the event. They are already inside the totals. */
const before = (c: Creator) => { let at = Math.floor(Date.now() / 108e5) * 108e5; return Array.from({ length: 8 }, (_, i) => { const r = rng(hash(c.code + 'past' + i)), e = eventById(c.ev), qty = r() < 0.6 ? 1 : 2, cc = r() < 0.78 ? c.cc : ['DE', 'NL', 'FR', 'BG', 'PL'][Math.floor(r() * 5)]; at -= (0.6 + r() * 6) * 36e5; return { id: `past${i}`, at, cc, qty, ev: e.id, paid: commission(Math.max(0, c.tickets - 4 * (i + 1)), qty, e.eur), link: undefined }; }); };
export async function GET(req: NextRequest) {
  const s = await sync(), as = req.nextUrl.searchParams.get('as'), demo = as ? s.creators.get(nowCode(as)) : undefined, team = await isTeam(s), c = demo?.demo ? demo : await me(s);
  if (!c) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { keyHash, email, ...safe } = c, now = Date.now(), lang = await langFor(), mine = videos(s).filter(v => v.code === c.code), by = new Map(mine.map(v => [v.id, v])), idea = recEarn(s, c.code, now), ideaReal = s.sales.filter(x => x.idea === c.code).reduce((a, x) => a + (x.ideaEur ?? 0), 0), friends = [...s.creators.values()].filter(x => x.by === c.code);
  const d = [...s.drops].reverse().find(x => now - x.at < 36 * 3600e3 && (x.scope === 'World' || (x.scope === 'Europe' && inEurope(c.cc)) || x.scope === c.cc)), ev = d && eventById(d.ev), words = d?.kind && ev ? news(d.kind as 'artist', lang, ev.name) : null, own = d && ev && d.kind && d.title === news(d.kind as 'artist', 'en', ev.name).title;
  const posts = [...s.posts, ...s.refused.filter(p => !s.posts.some(x => x.url === p.url))].filter(p => p.code === c.code).sort((a, b) => b.at - a.at), done = s.done.get(c.code), songPay = posts.reduce((a, p) => a + p.pay, 0), price = (p: { pay: number; song?: string; views: number }) => { const k = p.song ? songsNow(s).find(x => x.id === p.song) : undefined; return p.pay || (k ? (k.perVideo ? rulesNow(s).test : Math.min(150, two((p.views / 1000) * (k.price ?? 0)))) : 0); }, tasks = s.missions.filter(m => done?.has(m.id)).reduce((a, m) => a + m.eur, 0), inv = friends.filter(f => f.inviteDone).length * INVITE.eur, due = dues(s, false).find(x => x.code === c.code), best = heat(s).find(r => r.cc === c.cc)?.cells, top = best ? FORMATS[best.reduce<number>((a, v, i) => ((v ?? 0) > (best[a] ?? 0) ? i : a), 0)] : FORMATS[0];
  const got = ideasFor(s, c.code, now), board = (f: Parameters<typeof lineup>[1]) => ({ views: lineup(s, f, 15, false, undefined, 'views'), tickets: lineup(s, f, 15) }), places = (by: 'views' | 'tickets') => ({ city: rankOf(s, c.code, x => x.city === c.city, by), cc: rankOf(s, c.code, x => x.cc === c.cc, by), eu: rankOf(s, c.code, x => inEurope(x.cc), by), world: rankOf(s, c.code, () => true, by) });
  return NextResponse.json({
    now, lang, acting: !!demo?.demo && team, me: { ...safe, cityName: CITIES[c.city].name, score: c.fit, earned: two(c.earned + idea) },
    ideas: (got.length ? got : starters(s, c, videos(s))).slice(0, 4).map(r => ({ id: r.id, ev: r.ev, format: r.format, hook: lineIn(lang, hookOf(r.format), s.lines.get(r.video)).hook, media: r.media, owner: r.name, cc: r.cc, sold: r.sold, times: r.times, at: r.at, asked: r.codes.length, why: whyFor(s, r, c) })),
    mine: s.recs.filter(r => r.code === c.code).reverse().slice(0, 4).map(r => { const n = recNow(s, r, now); return { id: r.id, hook: r.hook, media: r.media, at: r.at, done: n.done, asked: n.asked, filmed: n.filmed, tickets: n.tickets, views: n.views, idea: two(n.idea), countries: n.countries, top: n.versions.filter(v => v.state === 'posted').sort((a, b) => b.tickets - a.tickets || b.views - a.views).slice(0, 5).map(v => ({ code: v.code, name: v.name, cc: v.cc, city: v.city, line: v.line, tickets: v.tickets })) }; }),
    links: [...s.links.values()].filter(l => l.code === c.code).sort((a, b) => b.at - a.at || b.tickets - a.tickets).map(l => { const v = by.get('k-' + l.slug), song = l.to.startsWith('song:'), track = song ? s.tracks.get(l.to.slice(5)) : undefined, got = track && broughtBy(s, track, now, 400).find(x => x.code === c.code); return { ...l, song, views: song ? (got?.views ?? 0) : (v?.views ?? 0), apps: got ? Object.values(got.went).reduce((a, x) => a + x, 0) : 0, v: v && { rate: v.rate, low: v.low, high: v.high, avg: v.avg, grade: v.grade, times: v.times, media: v.media } }; }), top,
    sales: [...s.sales.filter(x => x.code === c.code && !x.self).slice(-12).reverse().map(x => ({ id: x.id, at: x.at, cc: x.cc, qty: x.qty, ev: x.ev, paid: x.paid ?? 0, link: x.link })), ...(c.demo && c.sold > 5 ? before(c) : [])].slice(0, 12),
    posts: posts.map(p => ({ ...p, worth: price(p) })),
    missions: s.missions.map(m => ({ ...m, done: done?.has(m.id) ?? false })), songs: songsNow(s).filter(x => openIn(x, c.cc) && !(x.demo && x.perVideo && !x.apple) && (!x.perVideo || x.count < rulesNow(s).seats + 5 || s.collabs.some(y => y.song === x.id && y.asked.includes(c.code)))), share: rulesNow(s).share, repost: rulesNow(s).repost, reposts: s.reposts.filter(x => x.code === c.code && x.status === 'done').slice(-3).reverse().map(x => ({ id: x.id, by: x.by, sid: x.song, song: s.tracks.get(x.song)?.title ?? '', at: x.at })), locked: songsNow(s).filter(x => !openIn(x, c.cc)).map(x => ({ id: x.id, title: x.title, artist: x.artist, pay: x.pay, cc: STEPS[x.step - 1].cc })),
    friends: friends.map(x => ({ name: x.name, city: CITIES[x.city].name, cc: x.cc, sold: x.sold })), here: [...s.creators.values()].filter(x => x.city === c.city).length,
    level: s.moments.filter(m => m.code === c.code && m.kind === 'level').at(-1)?.at ?? 0, mails: s.mails.filter(m => m.code === c.code && m.flow === 'team').slice(-5).reverse().map(m => ({ id: m.id, body: m.body, at: m.at })),
    money: { earned: two(c.earned + idea), paid: due?.paid ?? 0, due: due?.due ?? 0, ok: due?.status === 'approved', by: { tickets: two(Math.max(0, c.earned - songPay - tasks - inv - ideaReal - bonusOf(c.followers, c.sold) - (c.fee ?? 0))), bonus: bonusOf(c.followers, c.sold), fee: c.fee ?? 0, songs: songPay, missions: tasks, friends: inv, ideas: two(idea + ideaReal) } },
    drop: d ? { id: d.id, ev: d.ev, title: d.words?.[lang]?.[0] ?? (own && words ? words.title : d.title), text: d.words?.[lang]?.[1] ?? words?.text ?? d.text, at: d.at, cities: dropNow(d, now).cities } : null,
    collab: (() => { const x = [...s.collabs].reverse().find(y => y.asked.includes(c.code) && y.said[c.code] !== 'no' && now - y.at < 14 * 864e5), song = x && songsNow(s).find(y => y.id === x.song); return x && song ? { id: x.id, song: song.id, songTitle: song.title, artist: song.artist, eur: x.eur, ...collabText(lang, x.plan, song), said: x.said[c.code] === 'yes' } : null; })(),
    ai: aiOn(),
    rank: places('tickets'), seen: places('views'), boards: { city: board({ city: c.city }), cc: board({ cc: c.cc }), eu: board({ eu: true }), world: board({}) },
    push: (s.conf.vapid as { pub: string } | undefined)?.pub ?? '', login: demo ? '' : (await cookies()).get('ww_me')?.value ?? '',
  });
}
