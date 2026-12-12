// The artist's side: send a song, everybody who made it says yes, repost creators, see the money.
import { NextResponse, after, type NextRequest } from 'next/server';
import { NICHES } from '@/lib/brand';
import { rude } from '@/lib/clean';
import { ROLES, broughtBy, rulesNow, songCard, songVideos, type Part, type Track } from '@/lib/label';
import { send } from '@/lib/mail';
import { notify } from '@/lib/push';
import { cookieOpts, int, isTeam, langFor, myArtist, newArtistId, splitSig, text, tooFast, keepSong } from '@/lib/session';
import { newId, sha, sync, write, type State } from '@/lib/store';

export const dynamic = 'force-dynamic';
const no = (error: string, status = 400) => NextResponse.json({ error }, { status }), ok = (x: object = {}) => NextResponse.json({ ok: true, ...x });
const link = (o: string, s: State, t: Track, i: number) => `${o}/split/${t.id}-${i}-${splitSig(s, t, i)}`;

export async function GET(req: NextRequest) {
  const s = await sync(), q = req.nextUrl.searchParams, login = q.get('in');
  if (login) { const [id, key] = login.split('~'), a = s.artists.get(id), r = NextResponse.redirect(new URL('/artist', req.url)); if (a?.keyHash && key && a.keyHash === sha(key)) r.cookies.set('ww_artist', `${id}~${key}`, cookieOpts); return r; }
  const team = await isTeam(s), demo = s.artists.get(q.get('as') ?? ''), a = demo?.demo && !demo.real ? demo : await myArtist(s); if (!a || a.left) return no('Not signed in', 401);
  const now = Date.now(), r = rulesNow(s), songs = [...s.tracks.values()].filter(t => t.by === a.id).map(t => {
    const c = songCard(s, t, now), vids = t.step ? songVideos(s, t, now, 40) : [], asked = vids.filter(v => v.repost?.status === 'asked' && v.repost.who === 'artist'), free = vids.filter(v => !v.repost);
    return { ...c, who: t.step ? broughtBy(s, t, now, 5) : [], videos: [...asked, ...free].slice(0, 3), reposted: vids.filter(v => v.repost?.status === 'done' && v.repost.who === 'artist').slice(0, 3), links: t.split.flatMap((p, i) => (p.ok ? [] : [{ name: p.name, url: link(req.nextUrl.origin, s, t, i) }])) };
  }).sort((x, y) => Number(!!x.stopped) - Number(!!y.stopped) || y.step - x.step);
  const { keyHash, email, ...me } = a; return NextResponse.json({ now, lang: await langFor(), acting: !!demo?.demo && team, sample: a.demo, me, songs, rules: r });
}

type Song = { error: string } | { track: Omit<Track, 'at' | 'stepAt' | 'step' | 'demo'>; sound: string };
function readSong(b: any, artist: string, label: number): Song {
  const title = text(b.title, 60), mood = text(b.mood, 70), isrc = text(b.isrc, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''), fits = (Array.isArray(b.fits) ? b.fits : []).filter((x: any) => (NICHES as readonly string[]).includes(x)).slice(0, 3), sound = String(b.sound ?? '');
  if (!title || rude(title)) return { error: 'Write the title of the song.' }; if (isrc && !/^[A-Z]{2}[A-Z0-9]{3}\d{7}$/.test(isrc)) return { error: 'An ISRC has 12 characters, for example ROABC2600001.' }; if (!b.mine) return { error: 'Confirm that the song is yours.' };
  if (sound && (sound.length > 480000 || !/^[A-Za-z0-9+/]+={0,2}$/.test(sound))) return { error: 'The 15 seconds did not arrive. Choose the file again.' };
  const split: Part[] = [{ name: 'Global Records', role: 'Label' as const, pct: label, ok: true }, ...(Array.isArray(b.split) ? b.split : []).slice(0, 8).map((p: any) => ({ name: text(p?.name, 40), role: ROLES.includes(p?.role) && p.role !== 'Label' ? p.role : 'Songwriter', pct: int(p?.pct, 0, 100) })).filter((p: Part) => p.name && p.pct > 0).map((p: Part) => ({ ...p, ok: p.name === artist }))].filter(p => p.pct > 0);
  if (split.reduce((a, p) => a + p.pct, 0) !== 100) return { error: 'The parts together must be 100%.' }; if (!split.some(p => p.name === artist)) return { error: 'Your own part is missing.' };
  return { track: { id: newId(7).toLowerCase(), title, mood: mood || 'New', by: '', split, ...(fits.length ? { sure: fits } : {}), ...(isrc ? { isrc } : {}) }, sound };
}
async function add(b: any, artist: { id: string; name: string }, origin: string) {
  const r = readSong(b, artist.name, rulesNow(await sync()).label); if ('error' in r) return r; const t = { ...r.track, by: artist.id }; await write('track', { t }); if (r.sound) await write('sound', { id: t.id, b64: r.sound });
  const s = await sync(), k = s.tracks.get(t.id)!; after(() => notify(x => !!x.team, () => ({ title: `New song: ${t.title}`, body: artist.name, url: '/hq/songs', tag: 'song' })));
  return { id: t.id, title: t.title, links: k.split.flatMap((p, i) => (p.ok ? [] : [{ name: p.name, url: link(origin, s, k, i) }])) };
}

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null), s = await sync(), origin = req.nextUrl.origin; if (!b || typeof b !== 'object') return no('Send JSON.');
  if (b.type === 'splitok') {
    const t = s.tracks.get(text(b.id, 20)), i = int(b.i, 0, 9); if (!t?.split[i] || text(b.sig, 12) !== splitSig(s, t, i)) return no('This link does not work any more.', 404);
    if (!t.split[i].ok) { await write('splitok', { id: t.id, i }); after(() => notify(x => !!x.team, () => ({ title: `${t.split[i].name} said yes`, body: t.title, url: '/hq/songs', tag: 'split' }))); } return ok();
  }
  if (b.type === 'join') {
    if (await tooFast(5, 'artist')) return no('Too many songs from here. Wait a minute.', 429);
    const name = text(b.name, 40), city = text(b.city, 40), email = text(b.email, 120).toLowerCase(); if (name.length < 2 || rude(name)) return no('Write your artist name.'); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return no('This email does not look right.');
    const test = readSong(b, name, rulesNow(s).label); if ('error' in test) return no(test.error); const id = newArtistId(s, name), key = newId(24), lang = await langFor();
    await write('artist', { a: { id, name, city: city || 'Romania', genre: text(b.genre, 30) || 'Pop', followers: int(b.followers, 0, 1e9), listeners: int(b.listeners, 0, 1e9), handle: text(b.handle, 60) || undefined, email: email || undefined, keyHash: sha(key), lang } });
    const song = await add(b, { id, name }, origin); if ('error' in song) return no(song.error); const login = `${origin}/api/artist?in=${id}~${key}`;
    if (email) after(() => send(email, 'songin', lang, { name, title: song.title, app: login }, id)); const r = ok({ song, login }); r.cookies.set('ww_artist', `${id}~${key}`, cookieOpts); const z = await sync(); keepSong(r, z.artists.get(id), z.tracks.get(song.id)); return r;
  }
  const mine = await myArtist(s), demo = s.artists.get(text(b.as, 30)), a = demo?.demo && (await isTeam(s)) ? demo : mine; if (!a || a.left) return no('You are not signed in.', 401);
  switch (b.type) {
    case 'song': { if (a.demo) return no('A sample artist cannot send songs.'); if (await tooFast(5, 'artist')) return no('Too many songs from here. Wait a minute.', 429); const song = await add(b, a, origin); return 'error' in song ? no(song.error) : ok({ song }); }
    case 'reposted': {
      const t = s.tracks.get(text(b.song, 20)), now = Date.now(); if (!t || t.by !== a.id) return no('Unknown song.'); const v = songVideos(s, t, now, 60).find(x => x.id === b.video); if (!v) return no('Unknown video.'); if (v.repost?.status === 'done') return no('You reposted this one already.');
      let id = v.repost?.status === 'asked' ? v.repost.id : ''; if (!id) { if (s.reposts.filter(x => x.song === t.id && x.who === 'artist' && x.status === 'done' && now - x.at < 7 * 864e5).length >= 3) return no('Three reposts a week for every song. The next one counts next week.'); id = newId(8); await write('repost', { id, song: t.id, video: v.id, code: v.code, who: 'artist', by: a.name }); }
      await write('reposted', { id, url: text(b.url, 300) || undefined }); after(() => notify(y => y.code === v.code, () => ({ title: `${a.name} reposted your video`, body: `+€${rulesNow(s).repost}`, url: '/app', tag: 'repost' }))); return ok({ name: v.name, eur: rulesNow(s).repost });
    }
    case 'out': { const r = ok(); r.cookies.delete('ww_artist'); r.cookies.delete('ww_song'); return r; }
    case 'leave': { if (a.demo) return no('This is a sample artist.'); await write('artistgone', { id: a.id }); const r = ok(); r.cookies.delete('ww_artist'); r.cookies.delete('ww_song'); return r; }
  }
  return no('Unknown action.');
}
