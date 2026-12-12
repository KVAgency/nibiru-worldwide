import { NextResponse, after, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { addressOf, readPost } from '@/lib/posts';
import { latin, newCreator, newId, sync, write } from '@/lib/store';
import { CITIES, LANGS, countryName } from '@/lib/geo';
import { EVENTS, FORMATS, NICHES, PLATFORMS, eventById } from '@/lib/brand';
import { CLIPS, SONGS, songOpen } from '@/lib/content';
import { PLANS, collabText, songById, type Plan } from '@/lib/collab';
import { STAGES, dues, rightOf, songsNow, videos } from '@/lib/hq';
import { ALL_HOOKS, ALL_LANGS } from '@/lib/adrun';
import { parseLeads } from '@/lib/leads';
import { send, welcome } from '@/lib/mail';
import { dropNote, langOfCreator, notify, soldNote, vapid } from '@/lib/push';
import { fill } from '@/lib/flows';
import { eur } from '@/lib/i18n';
import { rude } from '@/lib/clean';
import { forget, sha } from '@/lib/store';
import { cookieOpts, int, hashPin, isTeam, langFor, me, pinHash, text, tooFast, where } from '@/lib/session';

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
  if (b.type === 'signout') { const r = ok(); r.cookies.set('ww_me', '', { ...cookieOpts, maxAge: 0 }); return r; }
  if (b.type === 'visit') { const r = ok(); if (!jar.get('ww_src')) { const w = await where(); if (!w.bot) { await write('visit', { src: 'direct', cc: w.cc, lang: w.lang }); r.cookies.set('ww_src', 'direct', cookieOpts); } } return r; }
  if (b.type === 'start') { await write('start', { src: jar.get('ww_src')?.value ?? 'direct' }); return ok(); }
  if (b.type === 'join') {
    const name = text(b.name, 24), city = CITIES[int(b.city, 0, CITIES.length - 1)];
    if (name.length < 2) return no('Type a name with at least 2 letters.');
    if (rude(name)) return no('Pick another name.');
    if (b.adult !== true) return no('You need to be 18 or older and agree to join.');
    const { c, key, fit } = newCreator(s, {
      name, city: city.i, platform: PLATFORMS.find(p => p === b.platform) ?? 'TikTok', niche: NICHES.includes(b.niche) ? b.niche : 'lifestyle', followers: int(b.followers, 0, 5e7), median: int(b.median, 0, 5e7), perWeek: int(b.perWeek ?? 3, 0, 30),
      doors: ['tickets', 'clips', 'songs'].filter(d => (b.doors ?? ['tickets']).includes(d)), src: jar.get('ww_src')?.value ?? 'direct', by: jar.get('ww_by')?.value,
      handle: text(b.handle, 40).replace(/^@+/, ''), email: /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(text(b.email, 90)) ? text(b.email, 90).toLowerCase() : '', lang: await langFor(),
    });
    const lead = [...s.leads.values()].find(l => l.id.toLowerCase() === jar.get('ww_lead')?.value)?.id;
    await write('join', { c, lead }); after(async () => { if (c.email) await welcome(c, req.nextUrl.origin); await notify(x => !!x.team, () => ({ title: `${c.name} joined`, body: `${CITIES[c.city].name}, ${countryName(c.cc)}. Score ${c.fit}.`, url: `/hq/creators?creator=${c.code}` })); });
    const r = ok({ code: c.code, login: `${c.code}~${key}`, status: c.status, fit: { total: fit.total, parts: fit.parts, best: fit.best.name } }); r.cookies.set('ww_me', `${c.code}~${key}`, cookieOpts); return r;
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
  const team = await isTeam(s), demo = b.as ? s.creators.get(text(b.as, 12)) : undefined, c = demo?.demo && team ? demo : await me(s);
  if (b.type === 'sub') {
    const end = String(b.sub?.endpoint ?? ''); if (!/^https:\/\/[\w.-]+\//.test(end) || !b.sub?.keys?.auth) return no('This phone did not give an address for notifications.'); if (b.team ? !team : !c) return no('Sign in first.', 401);
    for (const x of s.subs.values()) if ((x.sub as { endpoint?: string }).endpoint === end) await write('unsub', { id: x.id });
    await write('sub', { id: newId(10), code: b.team ? undefined : c!.code, team: b.team ? true : undefined, sub: { endpoint: end.slice(0, 600), keys: { auth: text(b.sub.keys.auth, 90), p256dh: text(b.sub.keys.p256dh, 180) } } }); return ok();
  }
  if (b.type === 'leave') { const own = await me(s); if (!own) return no('Sign in first.', 401); await forget(own.code); const r = ok(); r.cookies.set('ww_me', '', { ...cookieOpts, maxAge: 0 }); return r; }
  if (['link', 'post', 'licence', 'mission', 'answer', 'collabsay'].includes(b.type)) {
    if (!c) return no('Join first, then try again.', 401);
    if (c.status === 'paused') return no('This account is paused. Write to the team.', 403);
    if (b.type === 'link') {
      const song = SONGS.find(x => 'song:' + x.id === b.to), stem = latin(c.name).trim().split(' ')[0].toLowerCase() || 'me'; let slug = ''; do slug = `${stem}-${newId(4)}`; while (s.links.has(slug));
      const link = { slug, code: c.code, to: song ? 'song:' + song.id : eventById(b.to).id, platform: text(b.platform, 12) || 'TikTok', format: FORMATS.includes(b.format) ? b.format : FORMATS[0], title: text(b.title, 60) || (song ? song.title : 'New video') };
      await write('link', link); return ok({ link });
    }
    if (b.type === 'post') {
      const a = addressOf(text(b.url, 300)); if (!a) return no('Paste a TikTok, Instagram or YouTube link.');
      if (s.posts.some(p => p.url === a.url)) return no('This post is already in the list.');
      const post = { id: newId(8), code: c.code, link: s.links.get(text(b.link, 40))?.slug, clip: CLIPS.find(k => k.id === b.clip)?.id, ...a, ...(await readPost(a)) };
      await write('post', post);
      const clips = s.posts.filter(p => p.code === c.code && p.clip).length;
      await write('mission', { code: c.code, id: 'first' }); if (clips >= 3) await write('mission', { code: c.code, id: 'clip3' });
      return ok({ post });
    }
    if (b.type === 'licence') {
      const k = CLIPS.find(x => x.id === b.clip); if (!k) return no('This clip is gone. Pick another one.');
      const licence = { id: `${new Date().getFullYear()}-${newId(5).toUpperCase()}`, code: c.code, clip: k.id, from: int(b.from, 0, 36000), secs: int(b.secs, 5, 90) };
      await write('licence', licence); return ok({ licence });
    }
    if (b.type === 'collabsay') { const x = s.collabs.find(y => y.id === b.id && y.asked.includes(c.code)); if (!x) return no('Nobody asked for this.'); await write('collabsay', { id: x.id, code: c.code, yes: !!b.yes }); if (b.yes) after(() => notify(y => !!y.team, () => ({ title: `${c.name} said yes`, body: `${songById(x.song)?.title ?? 'Song'}, ${countryName(c.cc)}`, url: '/hq/artists' }))); return ok(); }
    if (b.type === 'answer') { const v = videos(s).find(x => x.id === b.id && x.code === c.code); if (!v || !s.rights.get(v.id)) return no('Nobody asked for this video.'); await write('rights', { id: v.id, status: b.yes ? 'yes' : 'no', code: text(b.spark, 120) || undefined }); return ok(); }
    if (!s.missions.some(m => m.id === b.id)) return no('This mission is over.');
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
    case 'rights': { const v = videos(s).find(x => x.id === b.id); if (!v) return no('Unknown video.'); await write('rights', { id: v.id, status: 'asked' }); after(async () => { const k = s.creators.get(v.code); if (!k) return; const l = langOfCreator(k), m = fill('won', l, { name: k.name, hook: v.hook, app: `${req.nextUrl.origin}/app` }); await notify(x => x.code === k.code, () => ({ title: m.subject, body: m.body.split('\n').filter(Boolean).find(y => y.includes(v.hook)) ?? v.hook, url: k.demo ? `/app?as=${k.code}` : '/app', tag: 'won' })); if (!k.demo && k.email) await send(k.email, 'won', l, { name: k.name, hook: v.hook, app: `${req.nextUrl.origin}/app` }, k.code); }); return ok(); }
    case 'ad': {
      const v = videos(s).find(x => x.id === b.id); if (!v) return no('Unknown video.'); if (rightOf(s, v, Date.now())?.status !== 'yes') return no(`${v.name} has not given the ad rights yet.`);
      const langs = ALL_LANGS.filter(l => (b.langs ?? []).includes(l)), hooks = ALL_HOOKS.filter(h => (b.hooks ?? []).includes(h)); if (!langs.length || !hooks.length) return no('Pick at least one language and one first line.');
      const ad = { id: newId(6), lines: s.lines.get(v.id), video: v.id, code: v.code, name: v.name, ev: v.ev, format: v.format, hook: v.hook, media: v.media, langs, hooks, perDay: int(b.perDay, 10, 100000), target: int(b.target, 3, 200), secs: int(b.secs ?? 75, 20, 7 * 86400) }; await write('ad', ad); return ok({ ad: { ...ad, at: Date.now() } });
    }
    case 'adstop': await write('adstop', { id: text(b.id, 12) }); return ok();
    case 'payout': { const all = dues(s, false), codes = new Set(Array.isArray(b.codes) ? b.codes : []), pick = all.filter(d => (b.all ? d.status === (b.paid ? 'approved' : 'open') : codes.has(d.code))); if (!pick.length) return no('Nothing to pay here.'); await write('payout', { status: b.paid ? 'paid' : 'approved', list: pick.map(d => [d.code, d.due]) }); if (b.paid) after(async () => { for (const d of pick) { const k = s.creators.get(d.code); if (!k || (k.demo && ![...s.subs.values()].some(x => x.code === k.code))) continue; const l = langOfCreator(k), m = fill('paid', l, { name: k.name, eur: eur(d.due, l), app: `${req.nextUrl.origin}/app` }); await notify(x => x.code === k.code, () => ({ title: m.subject, body: m.body.split('\n').filter(Boolean)[1] ?? '', url: '/app/wallet' })); if (!k.demo && k.email) await send(k.email, 'paid', l, { name: k.name, eur: eur(d.due, l), app: `${req.nextUrl.origin}/app` }, k.code); } }); return ok({ n: pick.length }); }
    case 'collab': {
      const song = songsNow(s).find(x => x.id === b.song); if (!song || !PLANS.includes(b.plan)) return no('Pick a song and a plan first.'); const asked = [...new Set((Array.isArray(b.codes) ? b.codes : []).map((x: unknown) => text(x, 12)))].filter(k => { const c1 = s.creators.get(k as string); return c1?.status === 'approved' && songOpen(song, c1.cc); }).slice(0, 60) as string[]; if (!asked.length) return no('Pick at least one creator.');
      const x = { id: newId(6), song: song.id, plan: b.plan as Plan, eur: int(b.eur, 0, 1000), secs: int(b.secs ?? 50, 20, 7 * 86400), asked }; await write('collab', x);
      after(() => notify(y => !!y.code && asked.includes(y.code), (_, c1) => { const w = collabText(langOfCreator(c1), x.plan, song); return { title: w.ask, body: `${w.title}. ${eur(x.eur, langOfCreator(c1))}`, url: c1?.demo ? `/app?as=${c1.code}` : '/app', tag: 'collab' }; })); return ok({ id: x.id, n: asked.length });
    }
    case 'note': if (!s.creators.has(b.code)) return no('Unknown creator.'); await write('note', { code: b.code, text: text(b.text, 400) }); return ok();
    case 'tier': if (!SONGS.some(x => x.id === b.id)) return no('Unknown song.'); await write('conf', { tier: { ...(s.conf.tier ?? {}), [b.id]: int(b.tier, 1, 3) } }); return ok();
    case 'shop': { const url = text(b.url, 300); if (url && !/^https:\/\/[^\s]+\.[a-z]{2,}/i.test(url)) return no('Paste a full link that starts with https.'); await write('conf', { shop: { ...(s.conf.shop ?? {}), [eventById(b.ev).id]: url } }); return ok(); }
    case 'message': { const k = s.creators.get(text(b.code, 12)), say = text(b.text, 400); if (!k || say.length < 2) return no('Write a message first.'); await write('mail', { id: newId(8), to: k.email ?? '', code: k.code, flow: 'team', subject: 'Message from the team', body: say, status: 'app' }); after(() => notify(x => x.code === k.code, () => ({ title: 'NIBIRU Worldwide', body: say, url: k.demo ? `/app?as=${k.code}` : '/app' }))); return ok(); }
    case 'setpin': { const pin = text(b.pin, 40); if (process.env.HQ_PIN) return no('The PIN is set on the server.'); if (pin && pin.length < 4) return no('Use at least 4 characters.'); await write('conf', { pin: pin ? hashPin(pin) : '' }); const r = ok(); r.cookies.set('ww_hq', pin ? hashPin(pin) : '', cookieOpts); return r; }
    case 'sim': await write('sim', { on: !!b.on }); return ok();
    case 'idea': if (!s.ideas.some(i => i.id === b.id)) return no('Unknown idea.'); await write('idea', { id: b.id, ok: !!b.ok, title: text(b.title, 70) }); return ok();
    case 'status': if (!s.creators.has(b.code)) return no('Unknown creator.'); await write('status', { code: b.code, status: ['approved', 'check', 'paused'].includes(b.status) ? b.status : 'check' }); return ok();
    case 'pay': await write('pay', { id: text(b.id, 12) }); return ok();
    case 'test': {
      const k = s.creators.get(text(b.code, 12)) ?? s.creators.get('LENA-7K')!, ev = EVENTS[0], qty = int(b.qty ?? 1, 1, 4);
      const id = newId(8); await write('sale', { id, code: k.code, ev: ev.id, qty, eur: qty * ev.eur, cc: k.cc, city: CITIES[k.city].name, via: 'test button' }); after(() => soldNote(id)); return ok({ code: k.code });
    }
    case 'reset': if (b.sure !== 'RESET') return no('Type RESET to confirm.'); await write('reset', {}); return ok();
  }
  return no('Unknown action.');
}
