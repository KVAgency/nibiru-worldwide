// The label’s distributor sends its daily report here: one line per song, country and day. CSV as text, or JSON { list: [{ song, cc, day, n, eur? }] }.
import { NextResponse, type NextRequest } from 'next/server';
import { readStreams } from '@/lib/label';
import { sync, write } from '@/lib/store';

const no = (error: string, status: number) => NextResponse.json({ error }, { status });
export async function POST(req: NextRequest) {
  const key = process.env.WEBHOOK_KEY; if (process.env.VERCEL && !key) return no('Set WEBHOOK_KEY first', 503); if (key && req.headers.get('x-worldwide-key') !== key) return no('Wrong key', 401);
  const raw = (await req.text()).slice(0, 2_000_000), s = await sync(); let text = raw;
  if (raw.trimStart().startsWith('{')) { try { const list = JSON.parse(raw).list; if (!Array.isArray(list)) return no('Send { list: [{ song, cc, day, n }] }', 400); text = list.slice(0, 20000).map((x: any) => [x?.song, x?.cc, x?.day, x?.n, x?.eur ?? ''].join(';')).join('\n'); } catch { return no('This is not JSON', 400); } }
  const r = readStreams(text, s); if (!r.list.length) return no('No line fits. Write: song, country, day, streams', 400);
  await write('streams', { list: r.list }); return NextResponse.json({ ok: true, lines: r.list.length, skipped: r.bad });
}
