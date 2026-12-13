import { findTowns, sameTown, town } from '../src/lib/towns.ts';
import { rude } from '../src/lib/clean.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { commission, joinRuns, levelFor, pagesOf, seat } from '../src/lib/brand.ts';
import { addressOf } from '../src/lib/posts.ts';
import { apply, bySlug, dropNow, fresh, heat, linkAt, moves, newCreator, newPath, tick, totals, type Row, newest as lastIn } from '../src/lib/store.ts';
import { IN, fitScore, readCount } from '../src/lib/score.ts';
import { answer, collabText, match } from '../src/lib/collab.ts';
import { PLANS, season } from '../src/lib/plan.ts';
import { sheetNow } from '../src/lib/pnl.ts';
import { newest } from '../src/lib/sources.ts';
import { pathNow } from '../src/lib/steps.ts';
import { RULES, STEPS, applyLabel, factsOf, gatesOf, moneyOf, readStreams, songCard, songVideos, songsNow, verdict, broughtBy, shopOk, SHOP_IDS } from '../src/lib/label.ts';
import { ROSTER } from '../src/lib/roster.ts';
import { ideasFor, recNow, recOf, whoFits } from '../src/lib/recs.ts';
import { toCheck, videos } from '../src/lib/hq.ts';
import { HOOKS, lineIn, TONGUES } from '../src/lib/lines.ts';
import { shots } from '../src/lib/app-words.ts';
import { LANGS, CITIES } from '../src/lib/geo.ts';
import { HOW } from '../src/lib/how.ts';
import { RULES as NO, saysAd } from '../src/lib/filter.ts';
import { kit } from '../src/lib/i18n.ts';
import { bonusOf, sizeOf } from '../src/lib/brand.ts';

const row = (id: number, type: string, data: object, at = 1): Row => ({ id, type, data, at });
const person = { name: 'Test Ana', city: 1, platform: 'TikTok', niche: 'travel', followers: 12000, median: 3000, perWeek: 3, doors: ['tickets'], src: 'ig-story' };
const sale = (id: number, code: string, qty: number, more: object = {}) => row(id, 'sale', { id: 's' + id, code, ev: 'bp27', qty, eur: qty * 125, cc: 'RO', city: 'x', via: 't', ...more });

test('levels change exactly at their limits', () => { for (const [t, n] of [[24, 1], [25, 2], [49, 2], [50, 3], [149, 3], [150, 4], [299, 4], [300, 5], [5000, 5]]) assert.equal(levelFor(t).n, n); });
test('several brands together: the first colours the app, songs open only for who chose them', () => {
  const a = joinRuns(['nb', 'gr', 'nb', 'x', 'constructor']); assert.deepEqual([a.runs, a.ev, a.doors], [['nb', 'gr'], 'galaxia', ['tickets', 'songs']]); assert.deepEqual(joinRuns(undefined).runs, ['bp']); assert.deepEqual(joinRuns(['gr']).doors, ['songs', 'tickets']);
  assert.deepEqual(pagesOf({ ...joinRuns(['bp', 'nb']), slug: 'ana' }), [{ w: 'bp', path: 'ana' }, { w: 'nb', path: 'ana/nibiru' }]); assert.deepEqual(pagesOf({ ...joinRuns(['nb', 'bp']), slug: 'ana' }).map(x => x.path), ['ana', 'ana/beach-please']);
});
test('a sale across a level pays each ticket at its own rate', () => { assert.equal(commission(24, 2, 100), 12.5); assert.equal(commission(0, 1, 125), 6.25); });
test('Selly reaches the top level with two tickets', () => {
  const s = fresh(); apply(s, sale(1, 'SELLY', 2, { link: 'selly-trip' })); const c = s.creators.get('SELLY')!;
  assert.equal(c.tickets, 300); assert.equal(levelFor(c.tickets).n, 5); assert.equal(s.links.get('selly-trip')!.tickets, 180); assert.equal(s.moments.at(-1)!.kind, 'level');
});
test('buying with your own link does not count', () => {
  const s = fresh(); apply(s, sale(1, 'SELLY', 2, { self: true }));
  assert.equal(s.creators.get('SELLY')!.tickets, 298); assert.equal(s.moments.at(-1)!.kind, 'flag'); assert.equal(totals(s, true, 2).tickets, 0);
});
test('the invite bonus is paid once, after 3 sold tickets, one step only', () => {
  const s = fresh(), join = (id: number, name: string, by?: string) => { const c = newCreator(s, { ...person, name, by }).c; apply(s, row(id, 'join', { c })); return c.code; }, has = (code: string) => s.creators.get(code)!.tickets;
  const a = join(1, 'Ana'), b = join(2, 'Bob', a), d = join(3, 'Dan', b);
  apply(s, sale(4, b, 2)); assert.equal(has(a), 0); apply(s, sale(5, b, 1)); assert.equal(has(a), 5); apply(s, sale(6, b, 4)); assert.equal(has(a), 5);
  apply(s, sale(7, d, 3)); assert.equal(has(b), 12); assert.equal(has(a), 5);
});
test('a mission counts once', () => { const s = fresh(); for (const i of [1, 2]) apply(s, row(i, 'mission', { code: 'SELLY', id: 'friend2' })); assert.equal(s.creators.get('SELLY')!.tickets, 301); });
test('same lines, same world: a replay gives the same numbers', () => {
  const go = () => { let s = fresh(); const t = s.base; tick(s, t + 36e5); s = apply(s, row(1, 'drop', { id: 'd1', ev: 'kpop', title: 't', text: '', scope: 'Europe', secs: 60 }, t)); return totals(s, false, t + 61e3); };
  assert.deepEqual(go(), go());
});
test('a campaign only grows, and reaches most cities', () => {
  const s = apply(fresh(), row(1, 'drop', { id: 'd2', ev: 'bp27', title: 't', text: '', scope: 'World', secs: 60 }, 0)), d = s.drops[0]; let last = 0;
  for (let t = 0; t <= 60e3; t += 5e3) { const n = dropNow(d, t).posts; assert.ok(n >= last); last = n; }
  console.log('campaign:', d.people, 'creators,', d.cities, 'cities,', dropNow(d, 60e3)); assert.ok(d.cities > 120, String(d.cities));
});
test('reset brings the demo world back', () => { let s = fresh(); s = apply(s, row(1, 'join', { c: newCreator(s, person).c })); s = apply(s, row(2, 'reset', {})); assert.equal(totals(s, true, 1).creators, 0); assert.equal(s.creators.get('SELLY')!.tickets, 298); });
test('the score comes from three typed numbers and is strict', () => {
  const f = (followers: number, median: number, day: number) => fitScore({ followers, median, perWeek: day * 7 });
  for (const x of [f(600, 300, 1), f(20000, 9000, 1), f(5e6, 5e6, 9)]) { assert.equal(x.total, x.parts.reduce((a, p) => a + p.got, 0)); assert.ok(x.total <= 100); }
  assert.ok(f(5000, 1200, 1).total < IN); assert.ok(f(2000, 800, 3).total < IN); assert.ok(f(10000, 5000, 1).total >= IN); assert.equal(f(1e6, 3e5, 5).total, 100); assert.equal(f(0, 0, 0).total, 0);
  assert.ok(f(50000, 30000, 2).total > f(50000, 30000, 1).total); assert.ok(f(50000, 30000, 1).total > f(10000, 30000, 1).total);
  assert.equal(readCount('12k'), 12000); assert.equal(readCount('1.2M'), 1200000); assert.equal(readCount('1,5 k'), 1500); assert.equal(readCount('12.000'), 12000); assert.equal(readCount('12 mii'), 12000); assert.equal(readCount('abc'), 0);
  assert.ok([...fresh().creators.values()].every(c => c.fit >= IN));
});
test('below 30 the door opens with three tickets, or with one song video that people watch', () => {
  const s = fresh(), low = { ...person, followers: 900, median: 400 }, a = newCreator(s, { ...low, name: 'Ana' }).c; assert.equal(a.status, 'check'); apply(s, row(1, 'join', { c: a }));
  apply(s, sale(2, a.code, 2)); assert.equal(s.creators.get(a.code)!.status, 'check'); apply(s, sale(3, a.code, 1)); assert.equal(s.creators.get(a.code)!.status, 'approved');
  const b = newCreator(s, { ...low, name: 'Bob', doors: ['songs', 'tickets'] }).c; apply(s, row(4, 'join', { c: b })); apply(s, row(5, 'post', { id: 'p1', code: b.code, url: 'u', platform: 'YouTube', title: 't', views: 100, live: true, song: 'seara' }));
  apply(s, row(6, 'views', { id: 'p1', views: 4999 })); assert.equal(s.creators.get(b.code)!.status, 'check'); apply(s, row(7, 'views', { id: 'p1', views: 5000 })); assert.equal(s.creators.get(b.code)!.status, 'approved');
});
test('addresses carry the name of the creator and the title of the video, and never collide', () => {
  const s = fresh(), join = (id: number, name: string) => { const c = newCreator(s, { ...person, name }).c; apply(s, row(id, 'join', { c })); return c.slug; };
  assert.equal(join(1, 'Ștefan Țuțu'), 'stefan-tutu'); assert.match(join(2, 'Ștefan Țuțu'), /^stefan-tutu-[a-z-]+$/); assert.notEqual(join(3, 'HQ'), 'hq'); assert.notEqual(join(4, 'selly'), 'selly'); assert.equal(join(5, 'Иван'), 'ivan');
  const all = [...s.creators.values()].map(c => c.slug); assert.equal(new Set(all).size, all.length); assert.ok(all.every(x => /^[a-z0-9-]{2,60}$/.test(x)), all.find(x => !/^[a-z0-9-]{2,60}$/.test(x)));
  assert.equal(bySlug(s, 'selly')!.code, 'SELLY'); assert.equal(linkAt(s, 'SELLY', 'bucharest-to-the-beach')!.slug, 'selly-trip'); assert.equal(newPath(s, 'SELLY', 'Bucharest to the beach'), 'bucharest-to-the-beach-2'); assert.equal(newPath(s, 'SELLY', 'Invite'), 'invite-2'); assert.equal(newPath(s, 'SELLY', '???'), 'video');
});
test('post links are recognised, others refused', () => {
  assert.equal(addressOf('https://youtu.be/dQw4w9WgXcQ?t=3')?.vid, 'dQw4w9WgXcQ'); assert.equal(addressOf('www.tiktok.com/@a/video/7300000000000000000')?.platform, 'TikTok');
  assert.equal(addressOf('https://www.instagram.com/reel/Cx1_abc/')?.platform, 'Instagram'); assert.equal(addressOf('https://evil.example/tiktok.com'), null); assert.equal(addressOf('nothing'), null);
});
test('recommendations come from the table', () => { const s = fresh(), m = moves(s); assert.equal(m.length, 3); assert.equal(heat(s).length, 10); console.log(m.map(x => `${x.title} | ${x.why}`).join('\n')); });

test('an artist gets creators only where the song is open, at most two per city', () => {
  const s = fresh(), song = { id: 'fulloption', step: 3 }, m = match([...s.creators.values()], song, 40), open = ['RO', 'MD', 'BG', 'HU', 'RS', 'SK'];
  assert.equal(m.list.length, 40); assert.ok(m.list.every(x => open.includes(x.cc))); const town: Record<string, number> = {}; for (const x of m.list) town[x.city] = (town[x.city] ?? 0) + 1; assert.ok(Math.max(...Object.values(town)) <= 2);
  assert.ok(m.list.every((x, i) => !i || m.list[i - 1].score >= x.score));
});
test('nobody real is answered for: a person says yes themselves', () => {
  const s = fresh(), { c } = newCreator(s, { ...person, name: 'Ana' }); apply(s, row(1, 'join', { c })); apply(s, row(2, 'collab', { id: 'x1', song: 'morenito', plan: 'duet', eur: 60, secs: 50, asked: [c.code, 'SELLY'] }));
  const x = s.collabs.at(-1)!; assert.equal(answer(x, s.creators.get(c.code)!, 9e12).a, 'waiting'); assert.equal(answer(x, s.creators.get('SELLY')!, 9e12).a, 'waiting');
  apply(s, row(3, 'collabsay', { id: 'x1', code: c.code, yes: true })); assert.equal(answer(x, s.creators.get(c.code)!, 9e12).a, 'yes');
});
test('every plan, every idea and every shot exists in every language', () => {
  for (const l of LANGS) for (const p of ['duet', 'stage', 'first'] as const) { const w = collabText(l, p, { title: 'Song', artist: 'Artist' }); for (const v of Object.values(w)) assert.ok(v && !v.includes('{'), `${l} ${p}: ${v}`); }
  for (const l of TONGUES) for (const h of HOOKS) { const x = lineIn(l, h).hook; assert.ok(x.length > 5 && x.length <= 52 && !x.endsWith('.'), `${l} ${h}: ${x.length}`); } for (const l of LANGS) for (const h of HOOKS) assert.equal(shots(l, h).length, 3); assert.equal(lineIn('de', 'trip', { de: { trip: 'Neu' } }).hook, 'Neu');
});
test('a winner goes to other creators, and the one who had the idea earns 1%', () => {
  const s = fresh(), v = videos(s).filter(x => x.grade === 'winner' && x.code !== 'SELLY')[0], fits = whoFits(s, v, 48); assert.equal(fits.length, 48); assert.ok(new Set(fits.map(f => f.cc)).size >= 10); assert.ok(!fits.some(f => f.code === v.code)); assert.equal(new Set(fits.map(f => f.code)).size, 48);
  const n = newCreator(s, { ...person, city: 1, doors: ['tickets'] }).c; apply(s, row(1, 'join', { c: n })); apply(s, row(2, 'recommend', recOf('r1', v, [n.code, ...fits.slice(0, 11).map(f => f.code)], 75), 1000)); assert.equal(ideasFor(s, n.code, 2000)[0].id, 'r1');
  apply(s, row(3, 'link', { slug: 'ana-1', code: n.code, to: v.ev, platform: 'TikTok', format: v.format, title: 'x', from: 'r1' }, 1500)); assert.ok(!ideasFor(s, n.code, 2000).some(r => r.id === 'r1'));
  const before = s.creators.get(v.code)!.earned; apply(s, sale(4, n.code, 2, { link: 'ana-1' })); assert.ok(Math.abs(s.creators.get(v.code)!.earned - before - 2.5) < 1e-9);
  let last = 0; for (const sec of [0, 20, 40, 60, 75, 300]) { const x = recNow(s, s.recs.find(r => r.id === 'r1')!, 1000 + sec * 1000); assert.ok(x.filmed >= last && x.filmed <= x.asked); last = x.filmed; assert.equal(x.versions.find(y => y.code === n.code)!.tickets, 2); }
});

test('insults stay off the big screen, normal names pass', () => {
  const turn = (s: string) => s.replace(/[a-zA-Z]/g, c => { const b = c < 'a' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b); });
  for (const n of ['Qvpx', 'S h p x', 'Z.H.V.R', 'Chynnn', 'Cravf Obl', 'shpx3e']) assert.equal(rude(turn(n)), true, n);
  for (const n of ['Lena Films', 'Alexandru Pop', 'Ana Maria', 'Futura Beats', 'Analia', 'Sexton Mihai', 'Curvature', 'Dickson', 'Sussex Boys', 'Mikołaj', 'Apulia Nights', 'Ştefan', 'Cocktail Club']) assert.equal(rude(n), false, n);
});

test('every song splits to 100, climbs only through open gates, and its money adds up', () => {
  const s = fresh(), now = Date.now();
  for (const t of s.tracks.values()) {
    assert.equal(t.split.reduce((a, p) => a + p.pct, 0), 100, t.id); const x = songCard(s, t, now), m = x.m;
    assert.ok(Math.abs(m.into - (m.streams + m.tickets + m.shows)) < 1e-6); assert.ok(m.price <= RULES.cap, `${t.id} pays ${m.price}`);
    assert.ok(Math.abs(m.into - m.spent - m.dist - m.share - m.parts.filter(p => p.role !== 'Label').reduce((a, p) => a + p.eur, 0) - m.left) < 1e-6, `${t.id} leaks money`);
    if (x.say === 'climb') assert.ok(x.gates.every(g => g.ok), t.id);
  }
  assert.ok(songsNow(s).every(x => x.step > 0)); assert.equal(STEPS.length, 5);
});
test('a new song: the label opens a step, the first ten film it, every gate opens, and no number ever goes down', () => {
  const t0 = Date.now(), s = fresh(); let id = 1; const put = (type: string, data: Record<string, unknown>, at: number) => apply(s, { id: id++, type, data, at } as Row);
  put('artist', { a: { id: 'x', name: 'X', city: 'Cluj-Napoca', genre: 'Pop', followers: 10 } }, t0); put('track', { t: { id: 'neu1', title: 'Neu', by: 'x', mood: 'm', split: [{ name: 'Global Records', role: 'Label', pct: 50, ok: true }, { name: 'X', role: 'Artist', pct: 50, ok: true }] } }, t0);
  const t = s.tracks.get('neu1')!; let at = t0 + 1000, last = { paid: 0, free: 0, views: 0 }; assert.equal(factsOf(s, t, at).views, 0);
  for (const step of [1, 2, 3, 4]) { put('trackstep', { id: 'neu1', step }, at); for (let sec = 0; sec <= 160; sec += 5) { const f = factsOf(s, t, at + sec * 1000); assert.ok(f.paid >= last.paid && f.free >= last.free && f.views >= last.views, `step ${step} at ${sec} s`); last = f; } at += 160000; assert.equal(songCard(s, t, at).say, 'climb'); assert.equal(factsOf(s, t, at, true).views, 0); }
  const list = songVideos(s, t, at, 60); assert.equal(new Set(list.map(v => v.code)).size, list.length);
});
test('a song never pays creators more than half of what its views are worth', () => {
  const s = fresh(), t = s.tracks.get('tren')!, f = factsOf(s, t, Date.now()), m = moneyOf(f, t); assert.ok(m.price <= (m.worth * RULES.half) / 100 + 0.005); assert.ok(gatesOf(f, m, 3).length === 3); assert.ok(['climb', 'wait'].includes(verdict(t, gatesOf(f, m, 3), Date.now())));
});
test('a streams report is read line by line, and the same day is never counted twice', () => {
  const s = fresh(), r = readStreams('song,country,day,streams\ntren,HU,2026-12-11,620,0.98\nUltimul tren;RO;2026-12-11;1 500\nnothing,RO,2026-12-11,5\ntren,XX,2026-12-11,5', s); assert.equal(r.list.length, 2); assert.equal(r.list[1].n, 1500); assert.equal(r.bad, 3);
  const total = () => factsOf(s, s.tracks.get('tren')!, 2e12, true).streams.reduce((a, x) => a + x.n, 0); applyLabel(s, row(1, 'streams', { list: r.list })); assert.equal(total(), 2120); applyLabel(s, row(2, 'streams', { list: r.list })); assert.equal(total(), 2120);
});
test('copies of a sound add up, copies of a recording do not', () => {
  const j = { items: [{ date: '2', plots: [{ identifier: 'a', value: 10 }, { identifier: 'b', value: 5 }] }, { date: '1', plots: [{ identifier: 'a', value: 9 }, { identifier: 'c', value: 2 }] }] };
  assert.equal(newest(j, 'sum'), 17); assert.equal(newest(j, 'max'), 10); assert.equal(newest(null, 'sum'), undefined);
});
test('the season planner gives the numbers we say out loud', () => {
  assert.deepEqual([season(PLANS.low).tickets, season(PLANS.middle).tickets, season(PLANS.high).tickets], [2000, 12000, 25000]); const x = season(PLANS.middle); assert.equal(x.sales, 1440000); assert.ok(Math.abs(x.cost - 149672) < 1); assert.ok(Math.abs(x.back - 9.62) < 0.01); assert.ok(Math.abs(x.backNew - 4.81) < 0.01); assert.deepEqual([x.first, x.cover], [33000, 300]);
  const n = sheetNow(fresh(), false, Date.now()); assert.ok(Math.abs(n.sales - n.cost - n.left) < 1e-6); assert.ok(n.pct > 3 && n.pct < 20, String(n.pct));
});
test('onboarding: every step holds at most as many people as the one before', () => {
  const s = fresh(); for (const p of ['creator', 'artist'] as const) { const x = pathNow(s, p, false, Date.now()); assert.ok(x.all > 0, p); for (let i = 1; i < 6; i++) assert.ok(x.stops[i].reach <= x.stops[i - 1].reach, `${p} ${i}`); assert.equal(x.stops.reduce((a, y) => a + y.here, 0), x.all); }
});
test('who brought the listeners: own link, the shop they chose, and Selly first on his song', () => {
  const s = fresh(), t = s.tracks.get('seara')!, now = Date.now(), a = broughtBy(s, t, now); console.log('listeners:', a.slice(0, 4).map(x => [x.name, x.views, x.taps, Object.values(x.went).join('+'), x.plays].join(' ')).join(' | '));
  assert.equal(a[0].code, 'SELLY'); for (const x of a) assert.ok(Object.values(x.went).reduce((p, y) => p + y, 0) <= x.taps, x.name);
  apply(s, row(1, 'listen', { song: 'seara', code: 'SELLY', to: 'spotify', cc: 'RO' })); assert.equal(broughtBy(s, t, now)[0].went.spotify, 562); assert.deepEqual(broughtBy(s, t, now, 8, true), []);
});
test('a real song: plays are the extra streams of the week after the video', () => {
  const s = fresh(), c = newCreator(s, { ...person, doors: ['songs'] }).c, at = Date.parse('2026-12-10'), day = (d: number) => new Date(at + d * 864e5).toISOString().slice(0, 10); apply(s, row(1, 'join', { c })); apply(s, row(2, 'track', { t: { id: 'real1', title: 'Real', by: 'etaj9', mood: '', split: [] } })); s.tracks.get('real1')!.step = 1;
  apply(s, row(3, 'streams', { list: [-3, -2, -1, 0, 1, 2].map(d => ({ song: 'real1', cc: c.cc, day: day(d), n: d < 0 ? 100 : 400 })) })); s.posts.push({ id: 'p9', code: c.code, url: '', platform: 'TikTok', title: 'x', views: 5000, live: true, song: 'real1', status: 'counting', pay: 0, at } as never);
  assert.equal(broughtBy(s, s.tracks.get('real1')!, at + 3 * 864e5, 8, true)[0].plays, 900);
});
test('only real shop links are saved', () => { assert.ok(shopOk('spotify', 'https://open.spotify.com/track/1')); for (const u of ['http://open.spotify.com/track/1', 'https://open.spotify.com.evil.com/1', 'javascript:alert(1)', '']) assert.ok(!shopOk('spotify', u), u); assert.ok(!shopOk('apple', 'https://open.spotify.com/track/1')); });
test('a city is found by its name in every language', () => {
  for (const l of LANGS) for (const c of CITIES) assert.equal(sameTown(town(c.name, l))?.name, c.name, `${l}: ${town(c.name, l)}`);
  for (const [q, name] of [['Bucuresti', 'Bucharest'], ['cluj', 'Cluj-Napoca'], ['CLUJ NAPOCA', 'Cluj-Napoca'], ['Wien', 'Vienna'], ['koeln', 'Cologne'], ['Варшава', 'Warsaw']]) assert.equal(sameTown(q)?.name, name, q);
  assert.equal(sameTown('nowhere'), undefined); assert.equal(findTowns('buc')[0].name, 'Bucharest');
});
test('real artists: official links, no invented partner, no private account data', () => {
  const s = fresh(); assert.equal(ROSTER.length, 10);
  for (const x of ROSTER) {
    const t = s.tracks.get(x.song)!, a = s.artists.get(x.artist)!; assert.ok(a.real && t.real && t.step > 0 && t.step < 5 && !t.stopped, x.song); for (const k of SHOP_IDS) assert.ok(shopOk(k, t.out![k]!), `${x.song} ${k}`);
    assert.ok(x.preview.startsWith('https://audio-ssl.itunes.apple.com/')); assert.deepEqual(t.split.map(p => p.name), ['Global Records', x.name, 'Producers']); assert.equal(t.shows, 0); assert.ok(t.at >= Date.parse(x.out), `${x.song} is in the app before it was out`);
  }
  const first = songsNow(s); assert.deepEqual(first.slice(0, 10).map(x => !!x.apple), Array(10).fill(true));
});
test('the hall: every new name in Bucharest gets a place of its own', () => {
  const s = fresh(), b = CITIES.find(c => c.name === 'Bucharest')!.i, here = () => [...s.creators.values()].filter(c => c.city === b).length; assert.equal(here(), 4);
  const got = Array.from({ length: 8 }, (_, i) => { const c = newCreator(s, { ...person, name: `Juror ${i}`, city: b }).c; const at = Date.now() + i; apply(s, row(i + 1, 'join', { c: { ...c, joined: at } }, at)); return seat(lastIn(s).find(x => x.code === c.code)!.spot); });
  assert.deepEqual(got, ['05/10', '06/10', '07/10', '08/10', '09/10', '10/10', '#11', '#12']);
  const all = [...s.creators.values()], names = new Set(all.map(c => c.name)), slugs = new Set(all.map(c => c.slug)); assert.equal(names.size, all.length); assert.equal(slugs.size, all.length);
});
test('three sizes are paid in three ways', () => {
  assert.deepEqual([900, 19999, 20000, 99999, 100000].map(sizeOf), ['small', 'small', 'mid', 'mid', 'big']); assert.deepEqual([bonusOf(50000, 24), bonusOf(50000, 25), bonusOf(50000, 60), bonusOf(5000, 60), bonusOf(500000, 60)], [0, 50, 100, 0, 0]);
  const run = (followers: number) => { const s = fresh(), { c } = newCreator(s, { ...person, followers }); apply(s, row(1, 'join', { c })); for (let i = 0; i < 25; i++) apply(s, sale(2 + i, c.code, 1)); return { s, c: s.creators.get(c.code)! }; };
  const small = run(5000), mid = run(50000), big = run(500000); assert.equal(mid.c.earned - small.c.earned, 50); assert.equal(big.c.earned, small.c.earned);
  apply(big.s, row(40, 'fee', { code: big.c.code, eur: 800 })); apply(big.s, row(41, 'fee', { code: big.c.code, eur: 600 })); assert.equal(big.c.earned - small.c.earned, 600); assert.equal(big.c.fee, 600);
});
test('a refused video leaves every number, and comes back with a yes', () => {
  const s = fresh(), { c } = newCreator(s, person); apply(s, row(1, 'join', { c })); apply(s, row(2, 'post', { id: 'p1', code: c.code, url: 'https://x.test/1', platform: 'TikTok', title: 'One', views: 900, live: true })); const me = s.creators.get(c.code)!; assert.deepEqual([me.posts, me.views], [1, 900]);
  apply(s, row(3, 'judge', { id: 'p1', ok: false, why: 'music' })); assert.deepEqual([me.posts, me.views, s.refused[0].off], [0, 0, 'music']); apply(s, row(4, 'views', { id: 'p1', views: 5000 })); apply(s, row(5, 'pay', { id: 'p1', eur: 15 })); assert.deepEqual([me.views, me.earned], [0, 0]);
  apply(s, row(6, 'judge', { id: 'p1', ok: true })); assert.deepEqual([me.posts, me.views, s.refused.length, s.posts.at(-1)!.off], [1, 900, 0, undefined]);
  const wait = toCheck(s).filter(v => v.state === 'wait'), one = wait.find(v => v.demo)!; assert.equal(wait.filter(v => v.demo).length, 9); assert.ok(videos(s).some(v => v.id === one.id)); const { ev: _e, state: _s, checks: _c, why: _w, ...v } = one; apply(s, row(7, 'judge', { id: one.id, ok: false, why: 'ad', v })); assert.ok(!videos(s).some(x => x.id === one.id)); assert.equal(toCheck(s).filter(x => x.state === 'wait' && x.demo).length, 8); assert.equal(toCheck(s).find(x => x.id === one.id)!.why, 'ad');
});
test('the guide says the same in nine languages', () => {
  assert.equal(HOW.length, LANGS.length); const shape = (x: unknown): unknown => (Array.isArray(x) ? x.map(shape) : typeof x === 'string' ? (x.match(/\{\w+\}/g) ?? []).sort().join() : Object.fromEntries(Object.entries(x as object).map(([k, v]) => [k, shape(v)]))), one = shape(HOW[0]);
  for (const [i, h] of HOW.entries()) { assert.deepEqual(shape(h), one, LANGS[i]); assert.equal(h.nos.length, NO.length); assert.ok(!JSON.stringify(h).includes('""')); }
  for (const l of LANGS) assert.ok(saysAd(kit(l, { city: 'A', event: 'B', dates: 'C', link: 'D' }).caption), l); assert.ok(!saysAd('My road to the beach')); assert.ok(!saysAd('A sad day, add me'));
});
test('the star waits for the hall: no sample sale brings him to the top level', () => {
  const s = fresh(); tick(s, Date.now() + 2 * 864e5); const star = s.creators.get('SELLY')!; assert.equal(star.tickets, 298); assert.equal(levelFor(star.tickets).n, 4); apply(s, sale(1, 'SELLY', 2)); assert.equal(levelFor(star.tickets).n, 5);
});
