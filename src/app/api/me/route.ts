import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { dropNow, heat, lineup, rankOf, sync } from '@/lib/store';
import { CITIES, inEurope } from '@/lib/geo';
import { CLIP, FORMATS, INVITE, commission, eventById } from '@/lib/brand';
import type { Creator } from '@/lib/seed';
import { hash, rng } from '@/lib/rand';
import { isTeam, langFor, me } from '@/lib/session';
import { liveScore } from '@/lib/score';
import { adEarn, dues, rightOf, videos } from '@/lib/hq';
import { STEPS, openIn, rulesNow, songsNow } from '@/lib/label';
import { adNow } from '@/lib/adrun';
import { news } from '@/lib/news';
import { aiOn } from '@/lib/ai';
import { collabText } from '@/lib/collab';

export const dynamic = 'force-dynamic';
const two = (n: number) => Math.round(n * 100) / 100;
/** A sample creator's sales from before the event. They are already inside the totals. */
const before = (c: Creator) => { let at = Math.floor(Date.now() / 108e5) * 108e5; return Array.from({ length: 8 }, (_, i) => { const r = rng(hash(c.code + 'past' + i)), e = eventById(c.ev), qty = r() < 0.6 ? 1 : 2, cc = r() < 0.78 ? c.cc : ['DE', 'NL', 'FR', 'BG', 'PL'][Math.floor(r() * 5)]; at -= (0.6 + r() * 6) * 36e5; return { id: `past${i}`, at, cc, qty, ev: e.id, paid: commission(Math.max(0, c.tickets - 4 * (i + 1)), qty, e.eur), link: undefined }; }); };
export async function GET(req: NextRequest) {
  const s = await sync(), as = req.nextUrl.searchParams.get('as'), demo = as ? s.creators.get(as) : undefined, team = await isTeam(s), c = demo?.demo ? demo : await me(s);
  if (!c) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const { keyHash, email, ...safe } = c, now = Date.now(), lang = await langFor(), mine = videos(s).filter(v => v.code === c.code), by = new Map(mine.map(v => [v.id, v])), ads = adEarn(s, c.code, now), friends = [...s.creators.values()].filter(x => x.by === c.code);
  const d = [...s.drops].reverse().find(x => now - x.at < 36 * 3600e3 && (x.scope === 'World' || (x.scope === 'Europe' && inEurope(c.cc)) || x.scope === c.cc)), ev = d && eventById(d.ev), words = d?.kind && ev ? news(d.kind as 'artist', lang, ev.name) : null, own = d && ev && d.kind && d.title === news(d.kind as 'artist', 'en', ev.name).title;
  const posts = s.posts.filter(p => p.code === c.code).reverse(), done = s.done.get(c.code), clips = posts.reduce((a, p) => a + p.pay, 0), tasks = s.missions.filter(m => done?.has(m.id)).reduce((a, m) => a + m.eur, 0), inv = friends.filter(f => f.inviteDone).length * INVITE.eur, due = dues(s, false).find(x => x.code === c.code), best = heat(s).find(r => r.cc === c.cc)?.cells, top = best ? FORMATS[best.reduce<number>((a, v, i) => ((v ?? 0) > (best[a] ?? 0) ? i : a), 0)] : FORMATS[0];
  return NextResponse.json({
    now, lang, acting: !!demo?.demo && team, me: { ...safe, cityName: CITIES[c.city].name, score: liveScore(c.fit, c), earned: two(c.earned + ads) },
    links: [...s.links.values()].filter(l => l.code === c.code).sort((a, b) => b.at - a.at || b.tickets - a.tickets).map(l => { const v = by.get('k-' + l.slug); return { ...l, song: l.to.startsWith('song:'), v: v && { rate: v.rate, low: v.low, high: v.high, avg: v.avg, grade: v.grade, times: v.times, media: v.media } }; }), top,
    won: mine.flatMap(v => { const r = rightOf(s, v, now); if (!r || r.status === 'no') return []; const a = [...s.ads].reverse().find(x => x.video === v.id), n = a && adNow(a, now); return [{ id: v.id, hook: v.hook, media: v.media, ev: v.ev, times: v.times, tickets: v.tickets, status: r.status, ad: a && n ? { langs: a.langs.length, done: n.done, stopped: !!a.stopped, tickets: n.tickets, seen: n.seen, creator: two(n.creator) } : null }]; }),
    sales: [...s.sales.filter(x => x.code === c.code && !x.self).slice(-12).reverse().map(x => ({ id: x.id, at: x.at, cc: x.cc, qty: x.qty, ev: x.ev, paid: x.paid ?? 0, link: x.link })), ...(c.demo && c.sold > 5 ? before(c) : [])].slice(0, 12),
    posts: posts.map(p => ({ ...p, worth: Math.min(CLIP.cap, two((p.views / 1000) * CLIP.eurPer1000)) })), licences: s.licences.filter(l => l.code === c.code).reverse(),
    missions: s.missions.map(m => ({ ...m, done: done?.has(m.id) ?? false })), songs: songsNow(s).filter(x => openIn(x, c.cc) && (!x.perVideo || x.count < rulesNow(s).seats + 5 || s.collabs.some(y => y.song === x.id && y.asked.includes(c.code)))), share: rulesNow(s).share, repost: rulesNow(s).repost, reposts: s.reposts.filter(x => x.code === c.code && x.status === 'done').slice(-3).reverse().map(x => ({ id: x.id, by: x.by, song: s.tracks.get(x.song)?.title ?? '', at: x.at })), locked: songsNow(s).filter(x => !openIn(x, c.cc)).map(x => ({ id: x.id, title: x.title, artist: x.artist, pay: x.pay, cc: STEPS[x.step - 1].cc })),
    friends: friends.map(x => ({ name: x.name, city: CITIES[x.city].name, cc: x.cc, sold: x.sold })), here: [...s.creators.values()].filter(x => x.city === c.city).length,
    level: s.moments.filter(m => m.code === c.code && m.kind === 'level').at(-1)?.at ?? 0, mails: s.mails.filter(m => m.code === c.code && m.flow === 'team').slice(-5).reverse().map(m => ({ id: m.id, body: m.body, at: m.at })),
    money: { earned: two(c.earned + ads), paid: due?.paid ?? 0, due: due?.due ?? 0, ok: due?.status === 'approved', by: { tickets: two(Math.max(0, c.earned - clips - tasks - inv)), clips, missions: tasks, friends: inv, ads } },
    drop: d ? { id: d.id, ev: d.ev, title: d.words?.[lang]?.[0] ?? (own && words ? words.title : d.title), text: d.words?.[lang]?.[1] ?? words?.text ?? d.text, at: d.at, cities: dropNow(d, now).cities } : null,
    collab: (() => { const x = [...s.collabs].reverse().find(y => y.asked.includes(c.code) && y.said[c.code] !== 'no' && now - y.at < 14 * 864e5), song = x && songsNow(s).find(y => y.id === x.song); return x && song ? { id: x.id, song: song.id, songTitle: song.title, artist: song.artist, eur: x.eur, ...collabText(lang, x.plan, song), said: x.said[c.code] === 'yes' } : null; })(),
    ai: aiOn(),
    rank: { city: rankOf(s, c.code, x => x.city === c.city), cc: rankOf(s, c.code, x => x.cc === c.cc), eu: rankOf(s, c.code, x => inEurope(x.cc)), world: rankOf(s, c.code, () => true) },
    boards: { city: lineup(s, { city: c.city }, 20), cc: lineup(s, { cc: c.cc }, 28), eu: lineup(s, { eu: true }, 28), world: lineup(s, {}, 28) },
    push: (s.conf.vapid as { pub: string } | undefined)?.pub ?? '', login: demo ? '' : (await cookies()).get('ww_me')?.value ?? '',
  });
}
