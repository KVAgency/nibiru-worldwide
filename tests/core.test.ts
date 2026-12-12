import { rude } from '../src/lib/clean.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { clipPay, commission, levelFor } from '../src/lib/brand.ts';
import { addressOf } from '../src/lib/posts.ts';
import { apply, dropNow, fresh, heat, moves, newCreator, tick, totals, type Row } from '../src/lib/store.ts';
import { fitScore } from '../src/lib/score.ts';
import { answer, collabText, match, songById } from '../src/lib/collab.ts';
import { adNow, adRows } from '../src/lib/adrun.ts';
import { adText, AD_LANGS } from '../src/lib/ads.ts';
import { LANGS } from '../src/lib/geo.ts';

const row = (id: number, type: string, data: object, at = 1): Row => ({ id, type, data, at });
const person = { name: 'Test Ana', city: 1, platform: 'TikTok', niche: 'travel', followers: 12000, median: 3000, perWeek: 3, doors: ['tickets'], src: 'ig-story' };
const sale = (id: number, code: string, qty: number, more: object = {}) => row(id, 'sale', { id: 's' + id, code, ev: 'bp27', qty, eur: qty * 125, cc: 'RO', city: 'x', via: 't', ...more });

test('levels change exactly at their limits', () => { for (const [t, n] of [[9, 1], [10, 2], [199, 3], [200, 4], [5000, 5]]) assert.equal(levelFor(t).n, n); });
test('a sale across a level pays each ticket at its own rate', () => { assert.equal(commission(9, 2, 100), 11); assert.equal(commission(0, 1, 125), 6.25); });
test('clips: nothing under the minimum, never over the cap', () => { assert.equal(clipPay(3900), 0); assert.equal(clipPay(12500), 12.5); assert.equal(clipPay(9e6), 200); });
test('Lena reaches the next level with two tickets', () => {
  const s = fresh(); apply(s, sale(1, 'LENA-7K', 2, { link: 'lena-trip' })); const c = s.creators.get('LENA-7K')!;
  assert.equal(c.tickets, 200); assert.equal(levelFor(c.tickets).n, 4); assert.equal(s.links.get('lena-trip')!.tickets, 106); assert.equal(s.moments.at(-1)!.kind, 'level');
});
test('buying with your own link does not count', () => {
  const s = fresh(); apply(s, sale(1, 'LENA-7K', 2, { self: true }));
  assert.equal(s.creators.get('LENA-7K')!.tickets, 198); assert.equal(s.moments.at(-1)!.kind, 'flag'); assert.equal(totals(s, true, 2).tickets, 0);
});
test('the invite bonus is paid once, after 3 sold tickets, one step only', () => {
  const s = fresh(), join = (id: number, name: string, by?: string) => { const c = newCreator(s, { ...person, name, by }).c; apply(s, row(id, 'join', { c })); return c.code; }, has = (code: string) => s.creators.get(code)!.tickets;
  const a = join(1, 'Ana'), b = join(2, 'Bob', a), d = join(3, 'Dan', b);
  apply(s, sale(4, b, 2)); assert.equal(has(a), 0); apply(s, sale(5, b, 1)); assert.equal(has(a), 5); apply(s, sale(6, b, 4)); assert.equal(has(a), 5);
  apply(s, sale(7, d, 3)); assert.equal(has(b), 12); assert.equal(has(a), 5);
});
test('a mission counts once', () => { const s = fresh(); for (const i of [1, 2]) apply(s, row(i, 'mission', { code: 'LENA-7K', id: 'friend2' })); assert.equal(s.creators.get('LENA-7K')!.tickets, 201); });
test('same lines, same world: a replay gives the same numbers', () => {
  const go = () => { let s = fresh(); const t = s.base; tick(s, t + 36e5); s = apply(s, row(1, 'drop', { id: 'd1', ev: 'kpop', title: 't', text: '', scope: 'Europe', secs: 60 }, t)); return totals(s, false, t + 61e3); };
  assert.deepEqual(go(), go());
});
test('a campaign only grows, and reaches most cities', () => {
  const s = apply(fresh(), row(1, 'drop', { id: 'd2', ev: 'bp27', title: 't', text: '', scope: 'World', secs: 60 }, 0)), d = s.drops[0]; let last = 0;
  for (let t = 0; t <= 60e3; t += 5e3) { const n = dropNow(d, t).posts; assert.ok(n >= last); last = n; }
  console.log('campaign:', d.people, 'creators,', d.cities, 'cities,', dropNow(d, 60e3)); assert.ok(d.cities > 120, String(d.cities));
});
test('reset brings the demo world back', () => { let s = fresh(); s = apply(s, row(1, 'join', { c: newCreator(s, person).c })); s = apply(s, row(2, 'reset', {})); assert.equal(totals(s, true, 1).creators, 0); assert.equal(s.creators.get('LENA-7K')!.tickets, 198); });
test('scores add up and stay under 100', () => { const f = fitScore({ niche: 'k-pop', followers: 20000, median: 9000, cc: 'HU', perWeek: 5 }); assert.equal(f.total, f.parts.reduce((a, p) => a + p.got, 0)); assert.ok(f.total <= 100); assert.equal(f.best.id, 'kpop'); });
test('post links are recognised, others refused', () => {
  assert.equal(addressOf('https://youtu.be/dQw4w9WgXcQ?t=3')?.vid, 'dQw4w9WgXcQ'); assert.equal(addressOf('www.tiktok.com/@a/video/7300000000000000000')?.platform, 'TikTok');
  assert.equal(addressOf('https://www.instagram.com/reel/Cx1_abc/')?.platform, 'Instagram'); assert.equal(addressOf('https://evil.example/tiktok.com'), null); assert.equal(addressOf('nothing'), null);
});
test('recommendations come from the table', () => { const s = fresh(), m = moves(s); assert.equal(m.length, 3); assert.equal(heat(s).length, 10); console.log(m.map(x => `${x.title} | ${x.why}`).join('\n')); });

test('an artist gets creators only where the song is open, at most two per city', () => {
  const s = fresh(), song = songById('granita')!, m = match([...s.creators.values()], song, 40), open = ['RO', 'MD', 'BG', 'HU', 'RS', 'SK'];
  assert.equal(m.list.length, 40); assert.ok(m.list.every(x => open.includes(x.cc))); const town: Record<string, number> = {}; for (const x of m.list) town[x.city] = (town[x.city] ?? 0) + 1; assert.ok(Math.max(...Object.values(town)) <= 2);
  assert.ok(m.list.every((x, i) => !i || m.list[i - 1].score >= x.score));
});
test('nobody real is answered for: a person says yes themselves', () => {
  const s = fresh(), { c } = newCreator(s, { ...person, name: 'Ana' }); apply(s, row(1, 'join', { c })); apply(s, row(2, 'collab', { id: 'x1', song: 'midnight', plan: 'duet', eur: 60, secs: 50, asked: [c.code, 'LENA-7K'] }));
  const x = s.collabs.at(-1)!; assert.equal(answer(x, s.creators.get(c.code)!, 9e12).a, 'waiting'); assert.equal(answer(x, s.creators.get('LENA-7K')!, 9e12).a, 'waiting');
  apply(s, row(3, 'collabsay', { id: 'x1', code: c.code, yes: true })); assert.equal(answer(x, s.creators.get(c.code)!, 9e12).a, 'yes');
});
test('every plan and every ad line exists in every language', () => {
  for (const l of LANGS) for (const p of ['duet', 'stage', 'first'] as const) { const w = collabText(l, p, { title: 'Song', artist: 'Artist' }); for (const v of Object.values(w)) assert.ok(v && !v.includes('{'), `${l} ${p}: ${v}`); }
  for (const l of AD_LANGS) for (const h of ['trip', 'price', 'pov'] as const) assert.ok(adText(l, h).hook.length > 5); assert.equal(adText('de', 'trip', { de: { trip: 'Neu' } }).hook, 'Neu');
});
test('ads: money never goes past the budget, weak ads stop, the file has one row per ad', () => {
  const a = { id: 't1', video: 'k-lena-trip', code: 'LENA-7K', name: 'Lena', ev: 'bp27', format: 'Getting there', hook: 'x', media: { p: 'coast' }, langs: ['en', 'de', 'ro', 'fr'], hooks: ['trip', 'price', 'pov'], perDay: 500, target: 25, at: 1000, secs: 75 } as any;
  let before = 0; for (const sec of [1, 10, 30, 60, 75, 200]) { const n = adNow(a, 1000 + sec * 1000); assert.ok(n.spend >= before - 0.01, `spend fell at ${sec}`); assert.ok(n.spend <= 3500.5, `spend ${n.spend}`); before = n.spend; }
  const end = adNow(a, 1000 + 80e3); assert.ok(end.done); assert.ok(end.cells.some(c => c.state === 'stopped')); assert.equal(adRows(a, 'https://x.test').length, 12);
});

test('insults stay off the big screen, normal names pass', () => {
  const turn = (s: string) => s.replace(/[a-zA-Z]/g, c => { const b = c < 'a' ? 65 : 97; return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b); });
  for (const n of ['Qvpx', 'S h p x', 'Z.H.V.R', 'Chynnn', 'Cravf Obl', 'shpx3e']) assert.equal(rude(turn(n)), true, n);
  for (const n of ['Lena Films', 'Alexandru Pop', 'Ana Maria', 'Futura Beats', 'Analia', 'Sexton Mihai', 'Curvature', 'Dickson', 'Sussex Boys', 'Mikołaj', 'Apulia Nights', 'Ştefan', 'Cocktail Club']) assert.equal(rude(n), false, n);
});
