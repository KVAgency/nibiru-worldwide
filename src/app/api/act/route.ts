import { NextResponse, after, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { addressOf, readPost } from '@/lib/posts';
import { latin, newCreator, newId, newPath, sync, write } from '@/lib/store';
import { CITIES, LANGS, countryName } from '@/lib/geo';
import { EVENTS, FORMATS, PHOTO, PLATFORMS, STAR, eventById, joinRuns, nowCode, sizeOf } from '@/lib/brand';
import { SHOPS, SHOP_IDS, STEPS, openIn, readStreams, rulesNow, shopOk, songOf, songVideos, songsNow, type Shop } from '@/lib/label';
import { PLANS, collabText, match, type Plan } from '@/lib/collab';
import { costsNow } from '@/lib/pnl';
import { night } from '@/lib/sources';
import { PATH, spots, type PathId } from '@/lib/steps';
import { STAGES, dues, toCheck, videos } from '@/lib/hq';
import { RULES } from '@/lib/filter';
import { how } from '@/lib/how';
import { parseLeads } from '@/lib/leads';
import { send, welcome } from '@/lib/mail';
import { dropNote, langOfCreator, notify, recNote, soldNote, vapid } from '@/lib/push';
import { recOf, whoFits } from '@/lib/recs';
import { fill } from '@/lib/flows';
import { lineIn } from '@/lib/lines';
import { eur } from '@/lib/i18n';
import { artistWords } from '@/lib/artist-words';
import type { Lang } from '@/lib/geo';
import { rude } from '@/lib/clean';
import { forget, sha } from '@/lib/store';
import { keepCard, cookieOpts, int, hashPin, isTeam, langFor, me, pinHash, text, tooFast, where } from '@/lib/session';

const no = (error: string, status = 400) => NextResponse.json({ error }, { status });
const text2 = (v: unknown, max: number) => String(v ?? '').slice(0, max);
/** Campaign texts per language, checked: known languages, two short texts each. */
const own = (w: unknown) => { if (!w || typeof w !== 'object') return undefined; const r = Object.fromEntries(LANGS.flatMap(l => { const x = (w as Record<string, unknown>)[l]; return Array.isArray(x) && x[0] && x[1] ? [[l, [text(x[0], 70), text(x[1], 240)] as [string, string]]] : []; })); return Object.keys(r).length ? r : undefined; };
const ok = (x: object = {}) => NextResponse.json({ ok: true, ...x });

export async function POST(req: NextRequest) {
  if (await tooFast()) return no('Too many taps. Wait a minute and try again.', 429);
  const b = (await req.json().catch(() => ({}))) as Record<string, any>, s = await sync(), jar = await cookies();

  if (b.type === 'pin') {
    if (await tooFast(10, 'pin ')) return no('Too many tries. Wait a minute and try again.', 429);
    if (hashPin(text(b.pin, 40)) !== pinHash(s)) return no('Wrong PIN.', 401);
    const r = ok(); r.cookies.set('ww_hq', pinHash(s), cookieOpts); return r;
  }
  if (b.type === 'login') { const [code, key] = text(b.k, 60).split('~'), c = s.creators.get(code ?? ''); if (!c?.keyHash || !key || c.keyHash !== sha(key)) return no('This login link is not valid any more.', 401); const r = ok({ code: c.code }); r.cookies.set('ww_me', `${code}~${key}`, cookieOpts); return r; }
  if (b.type === 'signout') { const r = ok(); for (const k of ['ww_me', 'ww_card']) r.cookies.set(k, '', { ...cookieOpts, maxAge: 0 }); return r; }
  if (b.type === 'visit') { const r = ok(); if (!jar.get('ww_src')) { const w = await where(); if (!w.bot) { await write('visit', { src: 'direct', cc: w.cc, lang: w.lang }); r.cookies.set('ww_src', 'direct', cookieOpts); } } return r; }
  if (b.type === 'start') { await write('start', { src: jar.get('ww_src')?.value ?? 'direct' }); return ok(); }
  if (b.type === 'join') {
    const name = text(b.name, 24), city = CITIES[int(b.city, 0, CITIES.length - 1)];
    if (name.length < 2) return no('Type a name with at least 2 letters.');
    if (rude(name) || Object.keys(PHOTO).some(x => x.toLowerCase() === name.toLowerCase())) return no('Pick another name.');
    const run = joinRuns(b.runs ?? b.run);
    if (b.adult !== true) return no('You need to be 18 or older and agree to join.');
    const { c, key, fit } = newCreator(s, {
      name, city: city.i, platform: PLATFORMS.find(p => p === b.platform) ?? 'TikTok', niche: run.niche, followers: int(b.followers, 0, 5e7), median: int(b.median, 0, 5e7), perWeek: int(b.perWeek, 0, 140),
      doors: run.doors, ev: run.ev, runs: run.runs, src: jar.get('ww_src')?.value ?? 'direct', by: jar.get('ww_by')?.value,
      handle: text(b.handle, 40).replace(/^@+/, ''), email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(text(b.email, 90)) ? text(b.email, 90).toLowerCase() : '', lang: await langFor(),
    });
    const lead = [...s.leads.values()].find(l => l.id.toLowerCase() === jar.get('ww_lead')?.value)?.id;
    await write('join', { c, lead }); after(async () => { if (c.email) await welcome(c, req.nextUrl.origin); await notify(x => !!x.team, () => ({ title: `${c.name} joined`, body: `${CITIES[c.city].name}, ${countryName(c.cc)}. Score ${c.fit}.`, url: `/hq/creators?creator=${c.code}` })); });
    const r = ok({ code: c.code, login: `${c.code}~${key}`, slug: c.slug, status: c.status, fit }); r.cookies.set('ww_me', `${c.code}~${key}`, cookieOpts); keepCard(r, c); return r;
  }
  if (b.type === 'click') { const w = await where(), c = s.creators.get(text(b.code, 12)); if (c && !w.bot) await write('click', { code: c.code, cc: w.cc }); return ok(); }
  if (b.type === 'buy') {
    const [rc, rl] = (jar.get('ww_ref')?.value ?? '').split('~'), code = text(b.code, 12) || rc;
    if (!s.creators.has(code)) return no('This link has no creator. Open the creator’s link again.');
    const ev = eventById(b.ev), qty = int(b.qty, 1, 8), self = (await me(s))?.code === code, w = await where(), link = s.links.get(text(b.link, 40) || (rc === code ? rl : ''))?.slug;
    const id = newId(8); await write('sale', { id, code, link, ev: ev.id, qty, eur: qty * ev.eur, cc: w.cc, city: countryName(w.cc), via: 'test checkout', self: self || undefined }); after(() => soldNote(id));
    const r = ok({ self, id }); r.cookies.set('ww_src', 'ticket', cookieOpts); r.cookies.set('ww_by', code, cookieOpts); return r;
  }

  if (b.type === 'key') return ok({ pub: (await vapid()).pub });
  if (b.type === 'unsub') { const x = [...s.subs.values()].find(y => (y.sub as { endpoint?: string }).endpoint === b.end); if (x) await write('unsub', { id: x.id }); return ok(); }
  // From here on: a signed-in creator, or the team showing a demo account.
  const team = await isTeam(s), demo = b.as ? s.creators.get(nowCode(text(b.as, 12))) : undefined, c = demo?.demo && team ? demo : await me(s);
  if (b.type === 'sub') {
    const end = String(b.sub?.endpoint ?? ''); if (!/^https:\/\/[\w.-]+\//.test(end) || !b.sub?.keys?.auth) return no('This phone did not give an address for notifications.'); if (b.team ? !team : !c) return no('Sign in first.', 401);
    for (const x of s.subs.values()) if ((x.sub as { endpoint?: string }).endpoint === end) await write('unsub', { id: x.id });
    await write('sub', { id: newId(10), code: b.team ? undefined : c!.code, team: b.team ? true : undefined, sub: { endpoint: end.slice(0, 600), keys: { auth: text(b.sub.keys.auth, 90), p256dh: text(b.sub.keys.p256dh, 180) } } }); return ok();
  }
  if (b.type === 'leave') { const own = await me(s); if (!own) return no('Sign in first.', 401); await forget(own.code); const r = ok(); for (const k of ['ww_me', 'ww_card']) r.cookies.set(k, '', { ...cookieOpts, maxAge: 0 }); return r; }
  if (['link', 'post', 'mission', 'collabsay', 'agree'].includes(b.type)) {
    if (!c) return no('Join first, then try again.', 401);
    if (c.status === 'paused') return no('This account is paused. Write to the team.', 403);
    if (b.type === 'link') {
      const song = songsNow(s).find(x => 'song:' + x.id === b.to && openIn(x, c.cc)), stem = latin(c.name).trim().split(' ')[0].toLowerCase() || 'me'; let slug = ''; do slug = `${stem}-${newId(4)}`; while (s.links.has(slug));
      let from = s.recs.find(r => r.id === b.from && r.codes.includes(c.code))?.id; const v = !from && text(b.from, 60).startsWith('w~') ? videos(s).find(x => x.id === text(b.from, 60).slice(2) && x.code !== c.code) : undefined; if (v) { const rec = recOf(newId(8), v, [c.code], 60); await write('recommend', rec); from = rec.id; }
      const link = { slug, code: c.code, to: song ? 'song:' + song.id : eventById(b.to).id, platform: text(b.platform, 12) || 'TikTok', format: FORMATS.includes(b.format) ? b.format : FORMATS[0], title: text(b.title, 60) || (song ? song.title : 'New video'), from, path: '' }; link.path = newPath(s, c.code, link.title);
      await write('link', link); return ok({ link });
    }
    if (b.type === 'agree') { if (c.demo) return ok(); const now = (await write('agree', { code: c.code, reuse: !!b.reuse })).creators.get(c.code), r = ok(); if (now) keepCard(r, now); return r; }
    if (b.type === 'post') {
      const a = addressOf(text(b.url, 300)); if (!a) return no('Paste a TikTok, Instagram or YouTube link.');
      if (s.posts.some(p => p.url === a.url)) return no('This post is already in the list.');
      const lk = [s.links.get(text(b.link, 40))].find(l => l?.code === c.code), post = { id: newId(8), code: c.code, link: lk?.slug, song: lk?.to.startsWith('song:') ? lk.to.slice(5) : undefined, ...a, ...(await readPost(a)) };
      await write('post', post);
      await write('mission', { code: c.code, id: 'first' }); if (lk?.from) await write('mission', { code: c.code, id: 'idea1' }); if (post.song) await write('mission', { code: c.code, id: 'song1' });
      return ok({ post });
    }
    if (b.type === 'collabsay') { const x = s.collabs.find(y => y.id === b.id && y.asked.includes(c.code)); if (!x) return no('Nobody asked for this.'); await write('collabsay', { id: x.id, code: c.code, yes: !!b.yes }); if (b.yes) after(() => notify(y => !!y.team, () => ({ title: `${c.name} said yes`, body: `${songOf(s, x.song)?.title ?? 'Song'}, ${countryName(c.cc)}`, url: '/hq/artists' }))); return ok(); }
    if (!s.missions.some(m => m.id === b.id)) return no('This mission is over.');
    if (!c.demo && ['first', 'idea1', 'song1'].includes(b.id)) return no('Post the video and paste its link. It counts by itself.');
    if (!c.demo && b.id === 'friend2' && [...s.creators.values()].filter(x => x.by === c.code).length < 2) return no('Two friends have to join with your link first.');
    await write('mission', { code: c.code, id: b.id }); return ok();
  }

  if (!team) return no('Only the team can do this. Open /hq and type the PIN.', 401);
  // Online and without a PIN, anybody could open the team page: what could harm others stays shut until the PIN is set.
  if (process.env.VERCEL && !pinHash(s) && ['setpin', 'reset', 'shop', 'message'].includes(b.type)) return no('Set the team PIN on the server first.');
  switch (b.type) {
    case 'drop': {
      const ev = eventById(b.ev), scope = b.scope === 'Europe' || /^[A-Z]{2}$/.test(b.scope) ? b.scope : 'World';
      const drop = { id: newId(8), ev: ev.id, title: text(b.title, 70) || `${ev.name}: news`, text: text(b.text, 240), scope, kind: ['artist', 'price', 'idea', 'day'].includes(b.kind) ? b.kind : undefined, words: own(b.words), secs: int(b.secs ?? 60, 10, 86400) }; await write('drop', drop); after(() => dropNote(drop, req.nextUrl.origin)); return ok({ drop });
    }
    case 'leads': {
      const list = parseLeads(text2(b.text, 60000), text(b.cc, 2).toUpperCase() || 'RO', text(b.from, 60) || 'Added by the team').filter(l => !s.leads.has(l.id)); if (!list.length) return no('No new names found. Write one per line, for example: @mila.outside TikTok Vienna 24000');
      await write('leads', { list }); return ok({ added: list.length, list: list.slice(0, 5) });
    }
    case 'touch': { const l = s.leads.get(text(b.id, 20)); if (!l) return no('Unknown name.'); await write('touch', { id: l.id, how: text(b.how, 20) || 'Direct message' }); return ok(); }
    case 'stage': { const l = s.leads.get(text(b.id, 20)); if (!l || !STAGES.includes(b.stage)) return no('Unknown name or stage.'); await write('stage', { id: l.id, stage: b.stage }); return ok(); }
    case 'leadnote': if (!s.leads.has(b.id)) return no('Unknown name.'); await write('leadnote', { id: b.id, text: text(b.text, 400) }); return ok();
    case 'recommend': {
      const v = videos(s).find(x => x.id === b.id); if (!v) return no('Unknown video.'); const skip = new Set(Array.isArray(b.skip) ? b.skip : []), fits = whoFits(s, v, int(b.n ?? 48, 4, 120)).filter(f => !skip.has(f.code)); if (!fits.length) return no('Everybody who fits already has this idea.');
      const rec = recOf(newId(8), v, fits.map(f => f.code), int(b.secs ?? 75, 20, 7 * 86400)); await write('recommend', rec); after(() => recNote(rec, req.nextUrl.origin)); return ok({ id: rec.id, n: fits.length });
    }
    case 'payout': { const all = dues(s, false), codes = new Set(Array.isArray(b.codes) ? b.codes : []), pick = all.filter(d => (b.all ? d.status === (b.paid ? 'approved' : 'open') : codes.has(d.code))); if (!pick.length) return no('Nothing to pay here.'); await write('payout', { status: b.paid ? 'paid' : 'approved', list: pick.map(d => [d.code, d.due]) }); if (b.paid) after(async () => { for (const d of pick) { const k = s.creators.get(d.code); if (!k || (k.demo && ![...s.subs.values()].some(x => x.code === k.code))) continue; const l = langOfCreator(k), m = fill('paid', l, { name: k.name, eur: eur(d.due, l), app: `${req.nextUrl.origin}/app` }); await notify(x => x.code === k.code, () => ({ title: m.subject, body: m.body.split('\n').filter(Boolean)[1] ?? '', url: '/app/wallet' })); if (!k.demo && k.email) await send(k.email, 'paid', l, { name: k.name, eur: eur(d.due, l), app: `${req.nextUrl.origin}/app` }, k.code); } }); return ok({ n: pick.length }); }
    case 'collab': {
      const song = songsNow(s).find(x => x.id === b.song); if (!song || !PLANS.includes(b.plan)) return no('Pick a song and a plan first.'); const asked = [...new Set((Array.isArray(b.codes) ? b.codes : []).map((x: unknown) => text(x, 12)))].filter(k => { const c1 = s.creators.get(k as string); return c1?.status === 'approved' && openIn(song, c1.cc); }).slice(0, 60) as string[]; if (!asked.length) return no('Pick at least one creator.');
      const x = { id: newId(6), song: song.id, plan: b.plan as Plan, eur: int(b.eur, 0, 1000), secs: int(b.secs ?? 50, 20, 7 * 86400), asked }; await write('collab', x);
      after(() => notify(y => !!y.code && asked.includes(y.code), (_, c1) => { const w = collabText(langOfCreator(c1), x.plan, song); return { title: w.ask, body: `${w.title}. ${eur(x.eur, langOfCreator(c1))}`, url: c1?.demo ? `/app?as=${c1.code}` : '/app', tag: 'collab' }; })); return ok({ id: x.id, n: asked.length });
    }
    case 'note': if (!s.creators.has(b.code)) return no('Unknown creator.'); await write('note', { code: b.code, text: text(b.text, 400) }); return ok();
    case 'songstep': {
      const k = s.tracks.get(text(b.id, 20)), step = int(b.step, 1, 5); if (!k) return no('Unknown song.'); if (k.split.some(p => !p.ok)) return no(`${k.split.find(p => !p.ok)!.name} has not said yes to the split yet.`);
      await write('trackstep', { id: k.id, step }); const song = { id: k.id, step, fits: k.sure }, asked = match([...s.creators.values()], song, step === 1 ? rulesNow(s).seats : 60).list.map(x => x.code), info = songOf(s, k.id)!;
      if (step === 1 && asked.length) await write('collab', { id: newId(6), song: k.id, plan: 'first', eur: rulesNow(s).test, secs: 40, asked });
      const chief = s.artists.get(k.by), up = (chief?.lang === 'ro' ? 'ro' : 'en') as Lang; if (chief?.email && !chief.left) after(() => send(chief.email!, 'songup', up, { name: chief.name, title: k.title, step: artistWords(up).step[step - 1], eur: eur(STEPS[step - 1].budget, up), app: `${req.nextUrl.origin}/artist` }, chief.id));
      after(() => notify(y => !!y.code && (step === 1 ? asked.includes(y.code) : openIn(song, s.creators.get(y.code)?.cc ?? '')), () => ({ title: `${info.title}, ${info.artist}`, body: step === 1 ? 'New song. You are one of the first ten.' : `Open in ${STEPS[step - 1].name}`, url: '/app/songs', tag: 'song' }))); return ok({ asked: asked.length });
    }
    case 'costs': { const now = costsNow(s); await write('conf', { costs: Object.fromEntries(Object.keys(now).map(x => [x, Number.isFinite(+b.costs?.[x]) ? Math.min(1e6, Math.max(0, +b.costs[x])) : now[x as 'people']])) }); return ok(); }
    case 'nudge': {
      const path = (['creator', 'artist'].includes(b.path) ? b.path : 'creator') as PathId, ids = new Set((Array.isArray(b.ids) ? b.ids : []).map(String)), list = spots(s, path, false, Date.now()).filter(x => ids.has(x.id)).slice(0, 60); if (!list.length) return no('Nobody to write to.');
      for (const x of list) await write('nudge', { code: x.id });
      after(async () => { for (const x of list) { const k = path === 'artist' ? undefined : s.creators.get(x.code), l = langOfCreator(k), v = { name: k?.name ?? x.name, link: `${req.nextUrl.origin}/${k?.slug ?? ''}`, hook: lineIn(l, x.at >= 3 ? 'price' : 'trip').hook }, flow = x.at >= 3 ? 'again' as const : 'first' as const, m = fill(flow, l, v); if (!k) continue; await notify(y => y.code === k.code, () => ({ title: m.subject, body: m.body.split('\n').filter(Boolean)[0] ?? '', url: k.demo ? `/app?as=${k.code}` : '/app', tag: 'nudge' })); if (!k.demo && k.email) await send(k.email, flow, l, v, k.code); } }); return ok({ n: list.length });
    }
    case 'songstop': if (!s.tracks.has(b.id)) return no('Unknown song.'); await write('trackstop', { id: b.id, why: text(b.why, 120) || 'Stopped by the team' }); return ok();
    case 'songcount': if (!s.tracks.has(b.id)) return no('Unknown song.'); await write('songcount', { id: b.id, videos: int(b.videos, 0, 1e8) }); return ok();
    case 'loadnow': { const n = await night(req.nextUrl.origin); return ok({ climb: n.climb.length, stop: n.stop.length, songs: n.songs, youtube: n.youtube }); }
    case 'songcode': { const v = text(b.isrc, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!s.tracks.has(b.id)) return no('Unknown song.'); if (v && !/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(v)) return no('An ISRC has 12 characters, for example ROABC2600001.'); await write('trackset', { id: b.id, isrc: v }); return ok(); }
    case 'songout': { if (!s.tracks.has(b.id)) return no('Unknown song.'); const out: Partial<Record<Shop, string>> = {}; for (const k of SHOP_IDS) { const u = text(b[k], 300); if (u && !shopOk(k, u)) return no(`This is not a ${SHOPS[k][0]} link.`); if (u) out[k] = u; } await write('trackset', { id: b.id, out }); return ok(); }
    case 'songshow': if (!s.tracks.has(b.id)) return no('Unknown song.'); await write('show', { id: b.id }); return ok();
    case 'songrules': { const now = rulesNow(s), next = Object.fromEntries(Object.keys(now).map(x => [x, Number.isFinite(+b.rules?.[x]) ? Math.min(10000, Math.max(0, +b.rules[x])) : now[x as 'half']])) as typeof now; if (next.dist + next.share > 90) return no('Distribution and creators together cannot take more than 90%.'); await write('conf', { song: next }); return ok(); }
    case 'songstreams': { const r = readStreams(text2(b.text, 400000), s); if (!r.list.length) return no('No line fits. Write: song, country, day, streams. Example: seara, RO, 2026-12-11, 1840'); await write('streams', { list: r.list }); return ok({ n: r.list.length, bad: r.bad }); }
    case 'repostask': {
      const k = s.tracks.get(text(b.song, 20)), v = k && songVideos(s, k, Date.now(), 60).find(x => x.id === b.video); if (!k || !v) return no('Unknown video.'); if (!['artist', 'bigger', 'festival'].includes(b.who)) return no('Choose who reposts it.');
      const id = newId(8); await write('repost', { id, song: k.id, video: v.id, code: v.code, who: b.who, by: text(b.by, 40) || songOf(s, k.id)!.artist }); return ok({ id });
    }
    case 'reposted': { const x = s.reposts.find(y => y.id === text(b.id, 12)); if (!x) return no('Unknown repost.'); await write('reposted', { id: x.id, no: b.no ? true : undefined, url: text(b.url, 300) || undefined }); if (!b.no) after(() => notify(y => y.code === x.code, () => ({ title: `${x.by} reposted your video`, body: `+€${rulesNow(s).repost}`, url: '/app', tag: 'repost' }))); return ok(); }
    case 'shop': { const url = text(b.url, 300); if (url && !/^https:\/\/[^\s]+\.[a-z]{2,}/i.test(url)) return no('Paste a full link that starts with https.'); await write('conf', { shop: { ...(s.conf.shop ?? {}), [eventById(b.ev).id]: url } }); return ok(); }
    case 'message': { const k = s.creators.get(text(b.code, 12)), say = text(b.text, 400); if (!k || say.length < 2) return no('Write a message first.'); await write('mail', { id: newId(8), to: k.email ?? '', code: k.code, flow: 'team', subject: 'Message from the team', body: say, status: 'app' }); after(() => notify(x => x.code === k.code, () => ({ title: 'NIBIRU Worldwide', body: say, url: k.demo ? `/app?as=${k.code}` : '/app' }))); return ok(); }
    case 'setpin': { const pin = text(b.pin, 40); if (process.env.HQ_PIN) return no('The PIN is set on the server.'); if (pin && pin.length < 4) return no('Use at least 4 characters.'); await write('conf', { pin: pin ? hashPin(pin) : '' }); const r = ok(); r.cookies.set('ww_hq', pin ? hashPin(pin) : '', cookieOpts); return r; }
    case 'sim': await write('sim', { on: !!b.on }); return ok();
    case 'idea': if (!s.ideas.some(i => i.id === b.id)) return no('Unknown idea.'); await write('idea', { id: b.id, ok: !!b.ok, title: text(b.title, 70) }); return ok();
    case 'judge': {
      const v = toCheck(s).find(x => x.id === text(b.id, 40)), why = RULES.find(r => r === b.why); if (!v) return no('Unknown video.'); if (!b.ok && !why) return no('Pick a reason first.'); const { ev: _e, state: _s, why: _w, checks: _c, ...seen } = v;
      await write('judge', { id: v.id, ok: !!b.ok, why: b.ok ? undefined : why, v: v.url ? undefined : seen }); if (!b.ok) after(() => notify(x => x.code === v.code, (_, k) => { const w = how(langOfCreator(k)); return { title: `${w.off}: ${v.title}`, body: `${w.nos[RULES.indexOf(why!)]}. ${w.redo}`, url: k?.demo ? `/app/links?as=${k.code}` : '/app/links', tag: 'judge' }; })); return ok();
    }
    case 'fee': { const k = s.creators.get(text(b.code, 12)); if (!k || sizeOf(k.followers) !== 'big') return no('A fixed fee is for creators with 100,000 followers and more.'); await write('fee', { code: k.code, eur: int(b.eur, 0, 20000) }); return ok(); }
    case 'status': if (!s.creators.has(b.code)) return no('Unknown creator.'); await write('status', { code: b.code, status: ['approved', 'check', 'paused'].includes(b.status) ? b.status : 'check' }); return ok();
    case 'pay': { const p = s.posts.find(x => x.id === text(b.id, 12)); if (!p?.song) return no('Only videos with a song are paid by the view.'); const k = p.song ? songsNow(s).find(x => x.id === p.song) : undefined; await write('pay', { id: p.id, eur: p.song ? (k?.perVideo ? rulesNow(s).test : Math.min(150, Math.round(((p.views / 1000) * (k?.price ?? 0)) * 100) / 100)) : undefined }); return ok(); }
    case 'test': {
      const k = s.creators.get(text(b.code, 12)) ?? s.creators.get(STAR)!, ev = EVENTS[0], qty = int(b.qty ?? 1, 1, 4);
      const id = newId(8); await write('sale', { id, code: k.code, ev: ev.id, qty, eur: qty * ev.eur, cc: k.cc, city: CITIES[k.city].name, via: 'test button' }); after(() => soldNote(id)); return ok({ code: k.code });
    }
    case 'reset': if (b.sure !== 'RESET') return no('Type RESET to confirm.'); await write('reset', {}); return ok();
  }
  return no('Unknown action.');
}
