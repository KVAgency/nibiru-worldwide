// The 15 seconds an artist sent, one byte a sample. Only songs that creators may use, or the artist's own and the team's.
import { NextResponse, type NextRequest } from 'next/server';
import { isTeam, myArtist } from '@/lib/session';
import { sync } from '@/lib/store';

export async function GET(req: NextRequest) {
  const s = await sync(), id = req.nextUrl.searchParams.get('id') ?? '', t = s.tracks.get(id), b = s.sounds.get(id); if (!t || !b) return NextResponse.json({ error: 'No sound' }, { status: 404 });
  if ((!t.step || t.stopped) && !(await isTeam(s)) && (await myArtist(s))?.id !== t.by) return NextResponse.json({ error: 'Not open yet' }, { status: 403 });
  return new NextResponse(new Uint8Array(Buffer.from(b, 'base64')), { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'private, max-age=3600' } });
}
