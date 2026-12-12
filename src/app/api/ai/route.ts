import { NextResponse, type NextRequest } from 'next/server';
import { AI_CAP, AiError, newLines, aiOn, campaign, missionIdeas, review } from '@/lib/ai';
import { EVENTS, FORMATS, eventById } from '@/lib/brand';
import { COUNTRIES, inEurope } from '@/lib/geo';
import { dates } from '@/lib/i18n';
import { videos } from '@/lib/hq';
import { isTeam, langFor, me, text, tooFast } from '@/lib/session';
import { heat, newId, sync, write } from '@/lib/store';

export const maxDuration = 60;
const no = (error: string, status = 400) => NextResponse.json({ error }, { status });
const when = (id: string) => { const e = eventById(id); return dates('en', e.from, e.to); };
/** One door for everything Claude writes. Numbers and kinds of video go out; names never do. */
export async function POST(req: NextRequest) {
  if (await tooFast(12, 'ai ')) return no('Too many questions in one minute. Wait a little.', 429);
  const b = await req.json().catch(() => ({})), s = await sync(), team = await isTeam(s), today = new Date().toISOString().slice(0, 10);
  if (!aiOn()) return no('Claude is not connected yet. The team connects it in Settings.', 503);
  if (s.ai.day === today && s.ai.n >= AI_CAP) return no('Claude wrote enough for today. The prepared texts still work.', 429);
  try {
    if (b.kind === 'review') {
      const as = typeof b.as === 'string' ? s.creators.get(b.as) : undefined, c = as?.demo ? as : await me(s), v = c && videos(s).find(x => x.id === 'k-' + text(b.slug, 40) && x.code === c.code); if (!c) return no('Sign in first.', 401); if (!v) return no('This video has too few clicks for a review.');
      const h = heat(s).find(x => x.cc === c.cc)?.cells ?? [];
      return NextResponse.json({ review: await review(await langFor(), { first_line: v.hook, kind: v.format, platform: v.platform, event: eventById(v.ev).name, dates: when(v.ev), country: COUNTRIES[c.cc].name, clicks: v.clicks, tickets: v.tickets, tickets_per_100_clicks: +(v.rate * 100).toFixed(1), average_in_this_country: +(v.avg * 100).toFixed(1), kinds_that_sell_here: FORMATS.map((f, i) => ({ kind: f, tickets_per_100_clicks: h[i] ?? null })) }) });
    }
    if (!team) return no('Only the team can do this.', 401);
    if (b.kind === 'lines') {
      const v = videos(s).find(x => x.id === b.id); if (!v) return no('Unknown video.');
      const lines = await newLines({ title: v.hook, format: v.format, country: COUNTRIES[v.cc].name, event: eventById(v.ev).name, dates: when(v.ev), from: 'the Black Sea coast of Romania', better: +v.times.toFixed(1) }); if (!Object.keys(lines).length) return no('Claude sent no lines. Try again.');
      await write('lines', { id: v.id, lines }); return NextResponse.json({ lines });
    }
    if (b.kind === 'campaign') { const e = eventById(b.ev), news = text(b.news, 200); if (news.length < 4) return no('Write what happened first.'); return NextResponse.json({ words: await campaign({ event: e.name, dates: when(e.id), news }) }); }
    if (b.kind === 'missions') {
      const cs = [...s.creators.values()].filter(c => c.status === 'approved'), by: Record<string, { creators: number; never_posted: number; tickets: number }> = {}; for (const c of cs) { const x = (by[c.cc] ??= { creators: 0, never_posted: 0, tickets: 0 }); x.creators++; x.tickets += c.sold; if (!c.posts) x.never_posted++; }
      const ideas = (await missionIdeas({ countries: Object.entries(by).filter(([cc]) => inEurope(cc)).sort((x, y) => y[1].creators - x[1].creators).slice(0, 14).map(([cc, x]) => ({ country: COUNTRIES[cc].name, ...x })), tickets_per_100_clicks: heat(s).map(r => ({ country: COUNTRIES[r.cc].name, ...Object.fromEntries(FORMATS.map((f, i) => [f, r.cells[i]])) })), events: EVENTS.map(e => ({ name: e.name, dates: when(e.id) })), running: s.missions.map(m => m.title) })).map(i => ({ id: 'ai-' + newId(5), title: i.title.slice(0, 60), detail: i.detail.slice(0, 120), why: i.why.slice(0, 160), every: i.week ? 'This week' : 'This month', goal: 1, tickets: i.go === 'songs' ? 0 : 2, eur: i.go === 'songs' ? 15 : 0, go: i.go, ai: true }));
      await write('ideas', { list: ideas }); return NextResponse.json({ ideas });
    }
    return no('Unknown question.');
  } catch (x) { return no(x instanceof AiError ? x.message : 'Claude could not answer. Try again.', 502); }
}
